import { beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

import { createFakeDocumentStore } from './_fake-document-store';

const mocks = vi.hoisted(() => ({
  resolveRequestOwnerId: vi.fn(),
  fakeStore: null as ReturnType<typeof createFakeDocumentStore> | null,
  appearances: new Map<string, { theme: string; icon: string }>(),
  set: vi.fn(),
  clear: vi.fn(),
}));

vi.mock('@/lib/config/feature-flags', () => ({ isServerPersistenceConfigured: () => true }));
vi.mock('@/lib/server/identity/resolve', async () =>
  (await import('../helpers/owner-resolution-mock')).ownerResolveModule(
    mocks.resolveRequestOwnerId,
  ),
);
vi.mock('@/lib/server/agent-runtime/owner-scoped-documents', () => ({
  getOwnerScopedDocumentStore: async () => mocks.fakeStore!.store,
}));
vi.mock('@/lib/server/folder-appearance', () => ({
  appearancesForOwner: async () => mocks.appearances,
  setAppearanceForOwner: async (
    owner: string,
    id: string,
    look: { theme: string; icon: string },
  ) => {
    mocks.set(owner, id, look);
    mocks.appearances.set(id, look);
  },
  clearAppearanceForOwner: async (owner: string, id: string) => {
    mocks.clear(owner, id);
    mocks.appearances.delete(id);
  },
}));

import { GET, POST } from '@/app/api/folders/route';
import { DELETE, PATCH } from '@/app/api/folders/[id]/route';

const req = (url: string, init?: ConstructorParameters<typeof NextRequest>[1]) =>
  new NextRequest(url, init);
const json = (method: string, body: unknown) => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});
const params = (id: string) => ({ params: Promise.resolve({ id }) });

beforeEach(() => {
  vi.clearAllMocks();
  mocks.appearances = new Map();
  mocks.resolveRequestOwnerId.mockReturnValue('owner-1');
  mocks.fakeStore = createFakeDocumentStore();
});

describe('folder appearance through /api/folders', () => {
  it('creates a folder with its colour and icon and lists them back', async () => {
    const created = await POST(
      req(
        'http://localhost/api/folders',
        json('POST', { name: 'Álgebra', theme: 'idi', icon: 'Code' }),
      ),
    );
    expect(created.status).toBe(200);
    const { folder } = await created.json();
    expect(folder).toMatchObject({ name: 'Álgebra', theme: 'idi', icon: 'Code' });
    expect(mocks.set).toHaveBeenCalledWith('owner-1', folder.id, { theme: 'idi', icon: 'Code' });

    const listed = await (await GET(req('http://localhost/api/folders'))).json();
    expect(listed.folders[0]).toMatchObject({ id: folder.id, theme: 'idi', icon: 'Code' });
  });

  it('creates without appearance when none is sent', async () => {
    const created = await POST(
      req('http://localhost/api/folders', json('POST', { name: 'Plain' })),
    );
    const { folder } = await created.json();
    expect(folder.theme).toBeUndefined();
    expect(mocks.set).not.toHaveBeenCalled();
  });

  it.each([
    [{ name: 'A', theme: 'purple', icon: 'Code' }],
    [{ name: 'A', theme: 'mat', icon: 'NotAnIcon' }],
    [{ name: 'A', theme: 'mat' }],
  ])('refuses an invalid appearance on create %j', async (body) => {
    const res = await POST(req('http://localhost/api/folders', json('POST', body)));
    expect(res.status).toBe(400);
    await expect(res.json()).resolves.toMatchObject({
      error: { code: 'FOLDER_APPEARANCE_INVALID' },
    });
    expect(mocks.set).not.toHaveBeenCalled();
  });

  it('updates name and appearance together, or appearance alone', async () => {
    await mocks.fakeStore!.store.createFolder('folder-a', 'Math');
    const both = await PATCH(
      req(
        'http://localhost/api/folders/folder-a',
        json('PATCH', { name: 'Maths', theme: 'cie', icon: 'Scale' }),
      ),
      params('folder-a'),
    );
    expect(both.status).toBe(200);
    await expect(both.json()).resolves.toMatchObject({
      folder: { name: 'Maths', theme: 'cie', icon: 'Scale' },
    });

    const only = await PATCH(
      req('http://localhost/api/folders/folder-a', json('PATCH', { theme: 'gen', icon: 'Globe' })),
      params('folder-a'),
    );
    expect(only.status).toBe(200);
    await expect(only.json()).resolves.toMatchObject({
      folder: { name: 'Maths', theme: 'gen', icon: 'Globe' },
    });
  });

  it('does not set an appearance for a folder the owner does not have', async () => {
    const res = await PATCH(
      req('http://localhost/api/folders/folder-x', json('PATCH', { theme: 'mat', icon: 'Code' })),
      params('folder-x'),
    );
    expect(res.status).toBe(404);
    expect(mocks.set).not.toHaveBeenCalled();
  });

  it('refuses an invalid appearance on update', async () => {
    await mocks.fakeStore!.store.createFolder('folder-a', 'Math');
    const res = await PATCH(
      req('http://localhost/api/folders/folder-a', json('PATCH', { theme: 'x', icon: 'Code' })),
      params('folder-a'),
    );
    expect(res.status).toBe(400);
  });

  it('still requires a name when no appearance is sent', async () => {
    await mocks.fakeStore!.store.createFolder('folder-a', 'Math');
    const res = await PATCH(
      req('http://localhost/api/folders/folder-a', json('PATCH', {})),
      params('folder-a'),
    );
    expect(res.status).toBe(400);
  });

  it('deletes the appearance with the folder', async () => {
    await mocks.fakeStore!.store.createFolder('folder-a', 'Math');
    const res = await DELETE(
      req('http://localhost/api/folders/folder-a?mode=ungroup', { method: 'DELETE' }),
      params('folder-a'),
    );
    expect(res.status).toBe(200);
    expect(mocks.clear).toHaveBeenCalledWith('owner-1', 'folder-a');
  });
});
