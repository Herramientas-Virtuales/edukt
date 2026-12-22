/**
 * Route-side seam over `lib/persistence/folder-appearance.ts`: resolves the
 * pool, and keeps appearance failures from taking the folder list down.
 */
import { getServerPersistenceProvider } from '@/lib/persistence/server-provider';
import {
  deleteFolderAppearance,
  readFolderAppearances,
  saveFolderAppearance,
} from '@/lib/persistence/folder-appearance';
import type { FolderAppearance } from '@/lib/folder-appearance';

async function pool() {
  return (await getServerPersistenceProvider(process.env.DATABASE_URL ?? '')).pool;
}

/** Appearances by folder id; an unreadable table reads as none (folders fall back to defaults). */
export async function appearancesForOwner(ownerId: string): Promise<Map<string, FolderAppearance>> {
  try {
    return await readFolderAppearances(await pool(), ownerId);
  } catch (error) {
    console.error(`[Folders] Failed to read appearances [owner=${ownerId}]:`, error);
    return new Map();
  }
}

export async function setAppearanceForOwner(
  ownerId: string,
  folderId: string,
  appearance: FolderAppearance,
): Promise<void> {
  await saveFolderAppearance(await pool(), ownerId, folderId, appearance);
}

export async function clearAppearanceForOwner(ownerId: string, folderId: string): Promise<void> {
  try {
    await deleteFolderAppearance(await pool(), ownerId, folderId);
  } catch (error) {
    console.error(
      `[Folders] Failed to clear appearance [owner=${ownerId}, id=${folderId}]:`,
      error,
    );
  }
}
