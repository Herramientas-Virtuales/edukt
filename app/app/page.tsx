/**
 * `/app` — the product home (moved from `/`, which is now the edukt landing).
 *
 * With the workbench entry on, the home page is the workspace itself: the same
 * shell `/workspace` renders, entered with the sidebar folded (see
 * `defaultNavCollapsed`). With it off — the default — the classic home stays
 * exactly as it was, every option on it included.
 *
 * The decision is the server-side gate `/workspace` already uses, so the two
 * routes cannot disagree: a disabled `/workspace` redirects here and lands on
 * the classic home rather than looping.
 */
import { isWorkbenchEntryEnabled } from '@/lib/workbench/entry-gate';
import { WorkspaceEntry } from '@/components/workbench/WorkspaceEntry';
import { MATERIAL_DOCUMENT_UPLOAD_LIMIT } from '@/lib/server/materials/upload-limits';
import { ClassicHomePage } from '../classic-home';

export default function AppHomePage() {
  if (!isWorkbenchEntryEnabled())
    return <ClassicHomePage maxDocumentBytes={MATERIAL_DOCUMENT_UPLOAD_LIMIT} />;

  return <WorkspaceEntry />;
}
