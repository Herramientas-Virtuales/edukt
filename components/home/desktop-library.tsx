'use client';

import { useMemo, useState } from 'react';
import { Presentation, Search, Upload } from 'lucide-react';
import {
  CategoryBanner,
  CategoryTile,
  LibraryCourseCard,
  NewCategoryTile,
} from '@/components/home/library-parts';
import type { CourseRunStatus } from '@/lib/generation-run-client/course-card';
import type { FolderAppearance } from '@/lib/folder-appearance';
import { useI18n } from '@/lib/hooks/use-i18n';
import { cn } from '@/lib/utils';
import type { FolderRecord } from '@/lib/types/folder';
import type { DeleteFolderMode, StageListItem } from '@/lib/utils/stage-storage';

type SortKey = 'recent' | 'name';

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f8fc] dark:focus-visible:ring-offset-slate-950';

export interface PendingRunCard {
  id: string;
  item: StageListItem;
  status: CourseRunStatus | null;
  open: () => void;
}

/**
 * Desktop course library: category tiles, then "Mis cursos". Opening a
 * category swaps the tiles for that category's banner. Pure view; every
 * mutation is a callback owned by the home page.
 */
export function DesktopLibrary({
  hydrated,
  folders,
  courses,
  pendingRuns,
  runStatusFor,
  currentFolderId,
  onOpenFolder,
  searchQuery,
  onSearchChange,
  isSearching,
  courseCountByFolder,
  formatDate,
  importing,
  pptxImporting,
  pptxEnabled,
  onImport,
  onImportPptx,
  onNewFolder,
  onRenameFolder,
  onDeleteFolder,
  onMoveCourse,
  onCreateAndMove,
  pendingDeleteId,
  onDeleteCourse,
  onConfirmDelete,
  onCancelDelete,
  onRenameCourse,
  onOpenCourse,
}: {
  hydrated: boolean;
  folders: FolderRecord[];
  /** Courses matching the search (all courses when not searching). */
  courses: StageListItem[];
  pendingRuns: PendingRunCard[];
  runStatusFor: (stageId: string) => CourseRunStatus | null;
  currentFolderId: string | undefined;
  onOpenFolder: (id: string | undefined) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  isSearching: boolean;
  courseCountByFolder: Map<string, number>;
  formatDate: (ts: number) => string;
  importing: boolean;
  pptxImporting: boolean;
  pptxEnabled: boolean;
  onImport: () => void;
  onImportPptx: () => void;
  onNewFolder: () => void;
  onRenameFolder: (
    folder: FolderRecord,
  ) => (newName: string, appearance: FolderAppearance) => Promise<string | null>;
  onDeleteFolder: (folder: FolderRecord, mode: DeleteFolderMode) => void;
  onMoveCourse: (stageId: string, folderId: string | undefined) => void;
  onCreateAndMove: (stageId: string) => () => void;
  pendingDeleteId: string | null;
  onDeleteCourse: (id: string, e: React.MouseEvent) => void;
  onConfirmDelete: (id: string) => void;
  onCancelDelete: () => void;
  onRenameCourse: (id: string, newName: string) => void;
  onOpenCourse: (stageId: string) => void;
}) {
  const { t } = useI18n();
  const [sort, setSort] = useState<SortKey>('recent');
  const folderById = useMemo(() => new Map(folders.map((f) => [f.id, f])), [folders]);
  const folderOf = (c: StageListItem) => (c.folderId ? folderById.get(c.folderId) : undefined);
  const currentFolder = folders.find((f) => f.id === currentFolderId);

  const shown = useMemo(() => {
    const list = currentFolder ? courses.filter((c) => c.folderId === currentFolder.id) : courses;
    const sorted = [...list];
    if (sort === 'name') sorted.sort((a, b) => a.name.localeCompare(b.name, undefined));
    else sorted.sort((a, b) => b.updatedAt - a.updatedAt);
    return sorted;
  }, [courses, currentFolder, sort]);

  const showPending = !isSearching && !currentFolder;
  const totalCourses = courses.length;
  const empty = hydrated && folders.length === 0 && totalCourses === 0 && pendingRuns.length === 0;

  const heading = isSearching ? t('classroom.searchResults') : t('home.library.myCourses');

  const toolButton =
    'inline-flex h-11 items-center gap-2 rounded-[10px] border border-[#dbe2ee] bg-white px-3.5 text-[13px] font-semibold text-slate-700 transition-colors hover:border-[#93b5f6] disabled:opacity-50 dark:border-white/15 dark:bg-gray-900 dark:text-slate-200';

  return (
    <div className="flex w-full flex-col gap-12 text-left">
      {!hydrated ? (
        <div
          role="status"
          aria-label={t('common.loading')}
          data-library-skeleton
          className="flex flex-col gap-12"
        >
          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
            {Array.from({ length: 4 }, (_, i) => (
              <div
                key={i}
                className="h-[132px] animate-pulse rounded-[10px] bg-slate-200/70 dark:bg-white/5"
              />
            ))}
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
            {Array.from({ length: 3 }, (_, i) => (
              <div
                key={i}
                className="h-[300px] animate-pulse rounded-[10px] bg-slate-200/70 dark:bg-white/5"
              />
            ))}
          </div>
        </div>
      ) : (
        <>
          {currentFolder && !isSearching ? (
            <CategoryBanner
              folder={currentFolder}
              folders={folders}
              courseCount={courseCountByFolder.get(currentFolder.id) ?? 0}
              onBack={() => onOpenFolder(undefined)}
              onRename={onRenameFolder(currentFolder)}
              onDelete={(mode) => onDeleteFolder(currentFolder, mode)}
            />
          ) : (
            !isSearching && (
              <section
                id="home-categories"
                aria-labelledby="home-categories-title"
                className="scroll-mt-24"
              >
                <h2
                  id="home-categories-title"
                  className="mb-4 text-[22px] font-bold tracking-tight text-[#102440] dark:text-white"
                >
                  {t('home.library.categories')}
                </h2>
                <div
                  data-library-grid
                  className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5"
                >
                  {folders.map((folder) => (
                    <CategoryTile
                      key={folder.id}
                      folder={folder}
                      folders={folders}
                      courseCount={courseCountByFolder.get(folder.id) ?? 0}
                      onOpen={() => onOpenFolder(folder.id)}
                      onRename={onRenameFolder(folder)}
                      onDelete={(mode) => onDeleteFolder(folder, mode)}
                      onDropCourse={(stageId) => onMoveCourse(stageId, folder.id)}
                    />
                  ))}
                  <NewCategoryTile onClick={onNewFolder} />
                </div>
              </section>
            )
          )}

          <section id="home-courses" aria-labelledby="home-courses-title" className="scroll-mt-24">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-4">
              <h2
                id="home-courses-title"
                className="min-w-0 truncate text-[22px] font-bold tracking-tight text-[#102440] dark:text-white"
              >
                {heading}
                {isSearching && (
                  <span className="ml-2 text-sm font-medium tabular-nums text-slate-500">
                    ({courses.length})
                  </span>
                )}
              </h2>
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex h-11 w-full sm:w-64 items-center gap-2 rounded-[10px] border border-[#dbe2ee] bg-white px-3.5 focus-within:border-[#245fe8] focus-within:ring-2 focus-within:ring-[#245fe8]/25 dark:border-white/15 dark:bg-gray-900">
                  <Search className="size-[18px] shrink-0 text-slate-500" aria-hidden />
                  <span className="sr-only">{t('classroom.searchAriaLabel')}</span>
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    placeholder={t('classroom.searchPlaceholder')}
                    className="w-full bg-transparent text-sm text-[#102440] outline-none placeholder:text-slate-500 dark:text-white"
                  />
                </label>
                <label className="flex items-center gap-2 text-[13px] text-slate-600 dark:text-slate-400">
                  {t('home.library.sortLabel')}
                  <select
                    value={sort}
                    onChange={(e) => setSort(e.target.value as SortKey)}
                    className={cn(
                      'h-11 rounded-[10px] border border-[#dbe2ee] bg-white px-3 text-[13px] text-[#102440] dark:border-white/15 dark:bg-gray-900 dark:text-white',
                      FOCUS,
                    )}
                  >
                    <option value="recent">{t('home.library.sortRecent')}</option>
                    <option value="name">{t('home.library.sortName')}</option>
                  </select>
                </label>
                <button
                  type="button"
                  data-testid="home-course-import"
                  onClick={onImport}
                  disabled={importing}
                  className={cn(toolButton, FOCUS)}
                >
                  <Upload className="size-4" aria-hidden />
                  {t('import.classroom')}
                </button>
                {pptxEnabled && (
                  <button
                    type="button"
                    onClick={onImportPptx}
                    disabled={pptxImporting}
                    className={cn(toolButton, FOCUS)}
                  >
                    <Presentation className="size-4" aria-hidden />
                    {t('import.pptx')}
                  </button>
                )}
              </div>
            </div>

            {empty ? (
              <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
                {t('classroom.emptyLibraryHint')}
              </p>
            ) : isSearching && shown.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
                {t('classroom.searchEmpty')}
              </p>
            ) : currentFolder && shown.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-600 dark:text-slate-400">
                {t('home.library.emptyCategory')}
              </p>
            ) : (
              <div
                data-testid="home-course-grid"
                className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3"
              >
                {showPending &&
                  pendingRuns.map((run) => (
                    <LibraryCourseCard
                      key={run.id}
                      classroom={run.item}
                      folders={folders}
                      runStatus={run.status}
                      pendingCourse
                      formatDate={formatDate}
                      confirmingDelete={pendingDeleteId === run.id}
                      onOpen={run.open}
                      onRename={onRenameCourse}
                      onDelete={onDeleteCourse}
                      onConfirmDelete={() => onConfirmDelete(run.id)}
                      onCancelDelete={onCancelDelete}
                      onMove={() => {}}
                      onCreateAndMove={() => {}}
                    />
                  ))}
                {shown.map((classroom) => (
                  <LibraryCourseCard
                    key={classroom.id}
                    classroom={classroom}
                    categoryName={folderOf(classroom)?.name}
                    categoryTheme={folderOf(classroom)?.theme}
                    folders={folders}
                    runStatus={runStatusFor(classroom.id)}
                    formatDate={formatDate}
                    confirmingDelete={pendingDeleteId === classroom.id}
                    onOpen={() => onOpenCourse(classroom.id)}
                    onRename={onRenameCourse}
                    onDelete={onDeleteCourse}
                    onConfirmDelete={() => onConfirmDelete(classroom.id)}
                    onCancelDelete={onCancelDelete}
                    onMove={(folderId) => onMoveCourse(classroom.id, folderId)}
                    onCreateAndMove={onCreateAndMove(classroom.id)}
                  />
                ))}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
