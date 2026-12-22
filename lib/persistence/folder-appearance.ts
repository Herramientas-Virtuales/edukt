/**
 * The colour and icon of a category (folder), per owner. Additive and
 * app-level: the folder rows themselves live in the storage package, which
 * knows nothing of this table. A row is keyed by (owner, folder); the folder
 * routes write it, read it next to the folder list, and delete it with the
 * folder. A claim re-keys it with the folders (`./owner-claims.ts`).
 */
import type { Queryable } from '@openmaic/storage/document/pg';
import { applySchemaMigrations, type SchemaMigrationSet } from '@openmaic/storage/pg-migrations';
import {
  nodePostgresTransaction,
  type ConnectableQueryable,
} from '@openmaic/storage/server/reference';

import {
  isFolderIcon,
  isFolderTheme,
  type FolderAppearance,
  type FolderIcon,
  type FolderTheme,
} from '@/lib/folder-appearance';

import { ensureOwnerMergeSchema, fenceOwnerWrite } from './owner-merges';

export const FOLDER_APPEARANCE_SCHEMA = `
CREATE TABLE IF NOT EXISTS folder_appearance (
  owner_id TEXT NOT NULL,
  folder_id TEXT NOT NULL,
  theme TEXT NOT NULL,
  icon TEXT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (owner_id, folder_id)
)
`;

export const FOLDER_APPEARANCE_MIGRATIONS: SchemaMigrationSet = {
  store: 'folder-appearance',
  migrations: [{ version: 1, name: 'baseline', up: FOLDER_APPEARANCE_SCHEMA, transaction: false }],
};

export async function ensureFolderAppearanceSchema(queryable: Queryable): Promise<void> {
  await applySchemaMigrations(queryable, FOLDER_APPEARANCE_MIGRATIONS);
  await ensureOwnerMergeSchema(queryable);
}

/** The owner's saved appearances by folder id; rows outside the allowlists are skipped. */
export async function readFolderAppearances(
  queryable: Queryable,
  ownerId: string,
): Promise<Map<string, FolderAppearance>> {
  const result = await queryable.query<
    { folder_id: string; theme: string; icon: string } & Record<string, unknown>
  >('SELECT folder_id, theme, icon FROM folder_appearance WHERE owner_id = $1', [ownerId]);
  const out = new Map<string, FolderAppearance>();
  for (const row of result.rows) {
    if (isFolderTheme(row.theme) && isFolderIcon(row.icon)) {
      out.set(row.folder_id, { theme: row.theme as FolderTheme, icon: row.icon as FolderIcon });
    }
  }
  return out;
}

/** Upserts one appearance under the owner's write fence. Values are validated here too. */
export async function saveFolderAppearance(
  queryable: ConnectableQueryable,
  ownerId: string,
  folderId: string,
  appearance: FolderAppearance,
): Promise<void> {
  if (!isFolderTheme(appearance.theme) || !isFolderIcon(appearance.icon)) {
    throw new Error('invalid folder appearance');
  }
  await nodePostgresTransaction(queryable)(async (tx) => {
    await fenceOwnerWrite(tx, ownerId);
    await tx.query(
      `INSERT INTO folder_appearance (owner_id, folder_id, theme, icon)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (owner_id, folder_id)
       DO UPDATE SET theme = EXCLUDED.theme, icon = EXCLUDED.icon, updated_at = now()`,
      [ownerId, folderId, appearance.theme, appearance.icon],
    );
  });
}

export async function deleteFolderAppearance(
  queryable: Queryable,
  ownerId: string,
  folderId: string,
): Promise<void> {
  await queryable.query('DELETE FROM folder_appearance WHERE owner_id = $1 AND folder_id = $2', [
    ownerId,
    folderId,
  ]);
}

/**
 * The claim step: the anonymous owner's appearances move to the account. A
 * folder the account already has an appearance for keeps the account's; rows
 * of folders a merge dropped are removed with the retired owner.
 */
export async function rekeyFolderAppearance(
  tx: Queryable,
  fromOwnerId: string,
  toOwnerId: string,
): Promise<number> {
  const moved = await tx.query(
    `UPDATE folder_appearance f SET owner_id = $2
      WHERE f.owner_id = $1
        AND NOT EXISTS (SELECT 1 FROM folder_appearance t
                         WHERE t.owner_id = $2 AND t.folder_id = f.folder_id)
      RETURNING f.folder_id`,
    [fromOwnerId, toOwnerId],
  );
  await tx.query('DELETE FROM folder_appearance WHERE owner_id = $1', [fromOwnerId]);
  return moved.rows.length;
}
