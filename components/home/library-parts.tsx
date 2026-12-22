'use client';

import { useRef, useState } from 'react';
import { ChevronLeft, MoreHorizontal, Pencil, Plus, Trash2, Folder } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { CourseCover, COURSE_COVER_THEMES } from '@/components/course-cover/course-cover';
import type { CourseCoverTheme } from '@/components/course-cover/course-cover';
import { CategoryDialog } from '@/components/home/category-dialog';
import { FOLDER_ICON_COMPONENTS, folderLook } from '@/components/home/folder-icons';
import type { FolderAppearance } from '@/lib/folder-appearance';
import { CourseRunStatusLabel } from '@/components/generation/course-run-status-label';
import { MoveToFolderMenu } from '@/components/discovery/move-to-folder-menu';
import type { CourseRunStatus } from '@/lib/generation-run-client/course-card';
import { coverThemeFor } from '@/lib/brand/cover-theme';
import { useI18n } from '@/lib/hooks/use-i18n';
import { cn } from '@/lib/utils';
import type { FolderRecord } from '@/lib/types/folder';
import type { DeleteFolderMode, StageListItem } from '@/lib/utils/stage-storage';

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8] focus-visible:ring-offset-2 focus-visible:ring-offset-[#f6f8fc] dark:focus-visible:ring-offset-slate-950';

/** The tinted square of a category: its icon, or the initial of its name when it has none. */
function CategoryGlyph({
  folder,
  className,
  glyphClassName,
}: {
  folder: FolderRecord;
  className?: string;
  glyphClassName?: string;
}) {
  const { theme, icon } = folderLook(folder);
  const swatch = COURSE_COVER_THEMES[theme];
  const Icon = icon ? FOLDER_ICON_COMPONENTS[icon] : undefined;
  return (
    <span
      aria-hidden
      className={cn('flex shrink-0 items-center justify-center rounded-[10px]', className)}
      style={{ background: swatch.tint, color: swatch.ink }}
    >
      {Icon ? (
        <Icon className={glyphClassName ?? 'size-5'} />
      ) : (
        <span className="font-extrabold">
          {Array.from(folder.name.trim())[0]?.toUpperCase() ?? '?'}
        </span>
      )}
    </span>
  );
}

/** Actions of one category: rename (dialog with the storage error mapping) and delete. */
export function FolderMenu({
  folder,
  folders,
  courseCount,
  onRename,
  onDelete,
  className,
}: {
  folder: FolderRecord;
  folders: FolderRecord[];
  courseCount: number;
  onRename: (newName: string, appearance: FolderAppearance) => Promise<string | null>;
  onDelete: (mode: DeleteFolderMode) => void;
  className?: string;
}) {
  const { t } = useI18n();
  const [renaming, setRenaming] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button
            ref={triggerRef}
            type="button"
            aria-label={t('home.library.categoryOptions', { name: folder.name })}
            className={cn(
              'inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-slate-500 transition-colors hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/10',
              FOCUS,
              className,
            )}
          >
            <MoreHorizontal className="size-5" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="min-w-48 rounded-[10px]">
          <DropdownMenuItem className="min-h-11" onSelect={() => setRenaming(true)}>
            <Pencil className="size-4" />
            {t('classroom.rename')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {courseCount > 0 && (
            <DropdownMenuItem className="min-h-11" onSelect={() => onDelete('ungroup')}>
              <Folder className="size-4" />
              <span className="flex flex-col">
                <span>{t('classroom.deleteFolderOnly')}</span>
                <span className="text-xs text-muted-foreground">
                  {t('classroom.deleteFolderUngroupDesc')}
                </span>
              </span>
            </DropdownMenuItem>
          )}
          <DropdownMenuItem
            className="min-h-11 text-destructive focus:text-destructive"
            onSelect={() => setConfirmingDelete(true)}
          >
            <Trash2 className="size-4" />
            {courseCount > 0
              ? t('classroom.deleteFolderAndCourses', { count: courseCount })
              : t('classroom.delete')}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <CategoryDialog
        open={renaming}
        onOpenChange={setRenaming}
        folder={folder}
        folders={folders}
        onSubmit={onRename}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          triggerRef.current?.focus();
        }}
      />

      <AlertDialog open={confirmingDelete} onOpenChange={setConfirmingDelete}>
        <AlertDialogContent
          size="sm"
          className="rounded-[10px]"
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            triggerRef.current?.focus();
          }}
        >
          <AlertDialogTitle className="break-words">
            {t('classroom.deleteFolderTitle', { name: folder.name })}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {courseCount > 0
              ? t('classroom.deleteFolderConfirmRemove')
              : t('classroom.deleteFolderEmptyDesc')}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel className="min-h-11 rounded-[10px]">
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              className="min-h-11 rounded-[10px]"
              variant="destructive"
              onClick={() => onDelete(courseCount === 0 ? 'ungroup' : 'remove')}
            >
              {t('classroom.delete')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

/** A category tile: coloured initial, name and course count; also a drop target for courses. */
export function CategoryTile({
  folder,
  folders,
  courseCount,
  onOpen,
  onRename,
  onDelete,
  onDropCourse,
}: {
  folder: FolderRecord;
  folders: FolderRecord[];
  courseCount: number;
  onOpen: () => void;
  onRename: (newName: string, appearance: FolderAppearance) => Promise<string | null>;
  onDelete: (mode: DeleteFolderMode) => void;
  onDropCourse: (stageId: string) => void;
}) {
  const { t } = useI18n();
  const [dropActive, setDropActive] = useState(false);
  const isCourseDrag = (e: React.DragEvent) =>
    Array.from(e.dataTransfer.types).includes('text/stage-id');

  return (
    <div
      className={cn(
        'group relative flex min-h-[132px] rounded-[10px] border bg-white transition-colors hover:border-[#93b5f6] dark:bg-gray-900 dark:hover:border-[#245fe8]/60',
        dropActive
          ? 'border-[#245fe8] ring-2 ring-[#245fe8]/30'
          : 'border-[#e3e8f2] dark:border-white/10',
      )}
      data-testid="home-category-tile"
      onDragOver={(e) => {
        if (!isCourseDrag(e)) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        setDropActive(true);
      }}
      onDragLeave={() => setDropActive(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDropActive(false);
        const stageId = e.dataTransfer.getData('text/stage-id');
        if (stageId) onDropCourse(stageId);
      }}
    >
      <button
        type="button"
        onClick={onOpen}
        className={cn(
          'flex w-full flex-col items-start justify-between gap-4 rounded-[10px] p-5 text-left',
          FOCUS,
        )}
      >
        <CategoryGlyph folder={folder} className="size-11 text-lg" />
        <span className="flex min-w-0 max-w-full flex-col gap-0.5">
          <span className="truncate text-base font-semibold text-[#102440] dark:text-white">
            {folder.name}
          </span>
          <span className="text-[13px] text-slate-600 dark:text-slate-400">
            {t('home.library.courseCount', { count: courseCount })}
          </span>
        </span>
      </button>
      <FolderMenu
        folder={folder}
        folders={folders}
        courseCount={courseCount}
        onRename={onRename}
        onDelete={onDelete}
        className="absolute right-1.5 top-1.5"
      />
    </div>
  );
}

/** The dashed "new category" tile. */
export function NewCategoryTile({ onClick }: { onClick: () => void }) {
  const { t } = useI18n();
  return (
    <button
      type="button"
      data-testid="home-new-folder"
      onClick={onClick}
      className={cn(
        'flex min-h-[132px] flex-col items-start justify-between gap-4 rounded-[10px] border-[1.5px] border-dashed border-[#c0d4fb] bg-transparent p-5 text-left text-[#1c4cc4] transition-colors hover:border-[#245fe8] dark:border-[#245fe8]/40 dark:text-[#93b5f6]',
        FOCUS,
      )}
    >
      <span className="flex size-11 items-center justify-center rounded-[10px] bg-[#e8effd] dark:bg-[#245fe8]/20">
        <Plus className="size-5" aria-hidden />
      </span>
      <span className="text-[15px] font-semibold">{t('home.library.newCategory')}</span>
    </button>
  );
}

function BannerGlyph({ folder }: { folder: FolderRecord }) {
  const Icon = folder.icon ? FOLDER_ICON_COMPONENTS[folder.icon] : undefined;
  return Icon ? (
    <Icon className="size-8" />
  ) : (
    <>{Array.from(folder.name.trim())[0]?.toUpperCase() ?? '?'}</>
  );
}

/** Header of the open category: tinted banner, name, count and a way back. */
export function CategoryBanner({
  folder,
  folders,
  courseCount,
  onBack,
  onRename,
  onDelete,
}: {
  folder: FolderRecord;
  folders: FolderRecord[];
  courseCount: number;
  onBack: () => void;
  onRename: (newName: string, appearance: FolderAppearance) => Promise<string | null>;
  onDelete: (mode: DeleteFolderMode) => void;
}) {
  const { t } = useI18n();
  const theme = COURSE_COVER_THEMES[folderLook(folder).theme];
  return (
    <section
      aria-labelledby="home-category-title"
      className="rounded-[10px] p-6 md:p-8"
      style={{ background: theme.tint }}
    >
      <button
        type="button"
        onClick={onBack}
        className={cn(
          '-ml-2 mb-3 inline-flex h-11 items-center gap-1 rounded-[10px] px-2 text-sm font-semibold hover:bg-black/5',
          FOCUS,
        )}
        style={{ color: theme.ink }}
      >
        <ChevronLeft className="size-4" aria-hidden />
        {t('home.library.backToAll')}
      </button>
      <div className="flex items-center gap-3 md:gap-5">
        <span
          aria-hidden
          className="flex size-12 shrink-0 items-center justify-center md:size-16 rounded-[10px] bg-white text-[28px] font-extrabold"
          style={{ color: theme.ink }}
        >
          <BannerGlyph folder={folder} />
        </span>
        <div className="min-w-0 flex-1">
          <h1
            id="home-category-title"
            className="break-words text-[24px] font-extrabold leading-tight tracking-tight text-[#102440] md:text-[32px]"
          >
            {folder.name}
          </h1>
          <p className="mt-1 text-[13px] font-semibold" style={{ color: theme.ink }}>
            {t('home.library.courseCount', { count: courseCount })}
          </p>
        </div>
        <FolderMenu
          folder={folder}
          folders={folders}
          courseCount={courseCount}
          onRename={onRename}
          onDelete={onDelete}
          className="!text-[#102440] hover:!bg-black/10"
        />
      </div>
    </section>
  );
}

/** One course: its cover, title, meta line and actions menu. */
export function LibraryCourseCard({
  classroom,
  categoryName,
  categoryTheme,
  folders,
  runStatus = null,
  pendingCourse = false,
  formatDate,
  confirmingDelete,
  onOpen,
  onRename,
  onDelete,
  onConfirmDelete,
  onCancelDelete,
  onMove,
  onCreateAndMove,
}: {
  classroom: StageListItem;
  /** Name of the folder the course is in; undefined when it has none. */
  categoryName?: string;
  /** The category's chosen colour; absent: derived from the category name or the title. */
  categoryTheme?: CourseCoverTheme;
  folders: FolderRecord[];
  runStatus?: CourseRunStatus | null;
  pendingCourse?: boolean;
  formatDate: (ts: number) => string;
  confirmingDelete: boolean;
  onOpen: () => void;
  onRename: (id: string, newName: string) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onConfirmDelete: () => void;
  onCancelDelete: () => void;
  onMove: (folderId: string | undefined) => void;
  onCreateAndMove: () => void;
}) {
  const { t } = useI18n();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');
  const [moving, setMoving] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const renameAfterMenu = useRef(false);

  const theme = categoryTheme ?? coverThemeFor(categoryName ?? classroom.name);
  const sceneMeta =
    !pendingCourse && classroom.sceneCount > 0
      ? t('home.library.sceneCount', { count: classroom.sceneCount })
      : undefined;

  const commitRename = () => {
    if (!editing) return;
    const trimmed = draft.trim();
    if (trimmed && trimmed !== classroom.name) onRename(classroom.id, trimmed);
    setEditing(false);
  };

  return (
    <article
      data-testid="home-course-card"
      className="home-course-card group relative flex flex-col overflow-hidden rounded-[10px] border border-[#e3e8f2] bg-white transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(16,36,64,0.45)] motion-reduce:transition-none dark:border-white/10 dark:bg-gray-900"
      draggable={!confirmingDelete && !editing && !pendingCourse}
      onDragStart={(e) => {
        e.dataTransfer.setData('text/stage-id', classroom.id);
        e.dataTransfer.effectAllowed = 'move';
      }}
      onDragEnd={() => window.dispatchEvent(new CustomEvent('course-drag-end'))}
    >
      <button
        type="button"
        onClick={onOpen}
        aria-label={t('home.library.openCourse', { name: classroom.name })}
        className={cn('block w-full text-left', FOCUS)}
      >
        <CourseCover
          title={classroom.name}
          theme={theme}
          meta={sceneMeta}
          categoryLabel={categoryName}
        />
      </button>

      <div className="flex flex-1 flex-col gap-1 p-4 pb-3 pt-3.5">
        <div className="flex items-start gap-2">
          {editing ? (
            <input
              ref={inputRef}
              data-home-course-rename
              aria-label={t('classroom.rename')}
              value={draft}
              maxLength={100}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === 'Escape') {
                  e.preventDefault();
                  e.stopPropagation();
                }
                if (e.key === 'Enter') commitRename();
                if (e.key === 'Escape') setEditing(false);
              }}
              onBlur={commitRename}
              placeholder={t('classroom.renamePlaceholder')}
              className="h-11 min-w-0 flex-1 rounded-[10px] border border-[#245fe8] bg-transparent px-2 text-[17px] font-semibold outline-none"
            />
          ) : (
            <h3 className="min-w-0 flex-1 text-[17px] font-semibold leading-snug text-[#102440] dark:text-white">
              <button
                type="button"
                onClick={onOpen}
                className={cn('line-clamp-2 w-full rounded-[4px] text-left', FOCUS)}
              >
                {classroom.name}
              </button>
            </h3>
          )}
          {!confirmingDelete && (
            <DropdownMenu onOpenChange={(open) => !open && setMoving(false)}>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className={cn(
                    'home-course-more -mr-2 -mt-2 inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] text-slate-500 hover:bg-slate-900/5 dark:text-slate-400 dark:hover:bg-white/10',
                    FOCUS,
                  )}
                  aria-label={t('home.library.courseMenu', { name: classroom.name })}
                >
                  <MoreHorizontal className="size-5" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                className="min-w-48 rounded-[10px] [&_[data-slot=dropdown-menu-item]]:min-h-11"
                onCloseAutoFocus={(event) => {
                  if (renameAfterMenu.current) {
                    event.preventDefault();
                    renameAfterMenu.current = false;
                    requestAnimationFrame(() => inputRef.current?.focus());
                  }
                }}
              >
                {moving ? (
                  <>
                    <DropdownMenuItem
                      onSelect={(event) => {
                        event.preventDefault();
                        setMoving(false);
                      }}
                    >
                      <ChevronLeft className="size-4" />
                      {t('common.back')}
                    </DropdownMenuItem>
                    <MoveToFolderMenu
                      variant="items"
                      folders={folders}
                      currentFolderId={classroom.folderId}
                      onMove={onMove}
                      onCreateAndMove={onCreateAndMove}
                    />
                  </>
                ) : (
                  <>
                    {!pendingCourse && (
                      <>
                        <DropdownMenuItem
                          onSelect={() => {
                            renameAfterMenu.current = true;
                            setDraft(classroom.name);
                            setEditing(true);
                          }}
                        >
                          <Pencil className="size-4" />
                          {t('classroom.rename')}
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onSelect={(event) => {
                            event.preventDefault();
                            setMoving(true);
                          }}
                        >
                          <Folder className="size-4" />
                          {t('classroom.moveToFolder')}
                        </DropdownMenuItem>
                      </>
                    )}
                    <DropdownMenuItem
                      variant="destructive"
                      onClick={(event) => onDelete(classroom.id, event)}
                    >
                      <Trash2 className="size-4" />
                      {t('classroom.delete')}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>

        {runStatus ? (
          <div className="text-[13px] text-slate-600 dark:text-slate-400">
            <CourseRunStatusLabel status={runStatus} />
          </div>
        ) : (
          <p className="text-[13px] text-slate-600 dark:text-slate-400">
            {categoryName ?? t('classroom.ungrouped')} · {formatDate(classroom.updatedAt)}
          </p>
        )}
      </div>

      {confirmingDelete && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 border-t border-[#e3e8f2] bg-red-50 px-4 py-3 dark:border-white/10 dark:bg-red-950/30"
        >
          <span className="text-sm font-medium text-red-800 dark:text-red-200">
            {t('classroom.deleteConfirmTitle')}?
          </span>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onCancelDelete}
              className={cn(
                'h-11 rounded-[10px] px-3 text-sm font-medium text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10',
                FOCUS,
              )}
            >
              {t('common.cancel')}
            </button>
            <button
              type="button"
              onClick={onConfirmDelete}
              className={cn(
                'h-11 rounded-[10px] bg-red-600 px-4 text-sm font-semibold text-white hover:bg-red-700',
                FOCUS,
              )}
            >
              {t('classroom.delete')}
            </button>
          </div>
        </div>
      )}
    </article>
  );
}
