'use client';

import { useState } from 'react';
import { Check } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { COURSE_COVER_THEMES } from '@/components/course-cover/course-cover';
import { DEFAULT_ICON_FOR_THEME, FOLDER_ICON_COMPONENTS } from '@/components/home/folder-icons';
import { coverThemeFor } from '@/lib/brand/cover-theme';
import {
  FOLDER_ICONS,
  FOLDER_THEMES,
  type FolderAppearance,
  type FolderIcon,
  type FolderTheme,
} from '@/lib/folder-appearance';
import { useI18n } from '@/lib/hooks/use-i18n';
import { cn } from '@/lib/utils';
import {
  FOLDER_COUNT_LIMIT,
  FOLDER_NAME_MAX_WIDTH,
  validateFolderName,
} from '@/lib/utils/folder-name-validation';
import type { FolderRecord } from '@/lib/types/folder';

const FOCUS =
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#245fe8] focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950';

/**
 * Create or edit a category: name, colour (a course-cover theme) and icon.
 * Until the owner picks a colour (or icon) by hand, it follows the name
 * (keyword theme) so a sensible default is already selected.
 */
export function CategoryDialog({
  open,
  onOpenChange,
  folder,
  folders,
  onSubmit,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** The category being edited; absent when creating. */
  folder?: FolderRecord;
  folders: FolderRecord[];
  /** Saves; resolves to an error message to show, or null on success. */
  onSubmit: (name: string, appearance: FolderAppearance) => Promise<string | null>;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="rounded-[10px] sm:max-w-[440px]"
        onCloseAutoFocus={onCloseAutoFocus}
        data-testid="category-dialog"
      >
        <CategoryForm
          folder={folder}
          folders={folders}
          onSubmit={onSubmit}
          onClose={() => onOpenChange(false)}
        />
      </DialogContent>
    </Dialog>
  );
}

/** Mounted with the dialog's content, so its state starts fresh on every open. */
function CategoryForm({
  folder,
  folders,
  onSubmit,
  onClose,
}: {
  folder?: FolderRecord;
  folders: FolderRecord[];
  onSubmit: (name: string, appearance: FolderAppearance) => Promise<string | null>;
  onClose: () => void;
}) {
  const { t } = useI18n();
  const [name, setName] = useState(folder?.name ?? '');
  const [pickedTheme, setPickedTheme] = useState<FolderTheme | undefined>(folder?.theme);
  const [pickedIcon, setPickedIcon] = useState<FolderIcon | undefined>(folder?.icon);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const theme: FolderTheme = pickedTheme ?? coverThemeFor(name);
  const icon: FolderIcon = pickedIcon ?? DEFAULT_ICON_FOR_THEME[theme];
  const Preview = FOLDER_ICON_COMPONENTS[icon];

  const submit = async () => {
    if (busy) return;
    const check = validateFolderName(name);
    if (!check.ok) {
      setError(
        check.kind === 'empty'
          ? t('classroom.folderNameEmpty')
          : t('classroom.folderWidth', { width: check.width, max: FOLDER_NAME_MAX_WIDTH }),
      );
      return;
    }
    const trimmed = name.trim();
    if (
      folders.some((f) => f.id !== folder?.id && f.name.toLowerCase() === trimmed.toLowerCase())
    ) {
      setError(t('classroom.folderNameExists'));
      return;
    }
    if (!folder && folders.length >= FOLDER_COUNT_LIMIT) {
      setError(t('classroom.folderCountLimit'));
      return;
    }
    setBusy(true);
    const err = await onSubmit(trimmed, { theme, icon });
    setBusy(false);
    if (err) setError(err);
    else onClose();
  };

  const swatchLabel = (key: FolderTheme) => t(`home.library.colors.${key}`);

  return (
    <>
      <DialogHeader>
        <DialogTitle>
          {folder ? t('home.library.renameCategory') : t('home.library.newCategory')}
        </DialogTitle>
        <DialogDescription>{t('classroom.newFolderDesc')}</DialogDescription>
      </DialogHeader>

      <div className="space-y-5 py-1">
        <div>
          <label htmlFor="category-name" className="text-[13px] text-slate-600 dark:text-slate-400">
            {t('classroom.folderNameLabel')}
          </label>
          <input
            id="category-name"
            autoFocus
            value={name}
            maxLength={80}
            placeholder={t('classroom.folderNamePlaceholder')}
            onChange={(e) => {
              setName(e.target.value);
              setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void submit();
            }}
            className="mt-1.5 h-11 w-full rounded-[10px] border border-slate-300 bg-white px-3 text-sm outline-none focus:border-[#245fe8] focus:ring-2 focus:ring-[#245fe8]/30 dark:border-white/15 dark:bg-slate-900"
          />
          <p
            role={error ? 'alert' : undefined}
            className={cn('mt-1.5 text-xs', error ? 'text-destructive' : 'text-slate-500')}
          >
            {error ?? t('classroom.folderNameHint')}
          </p>
        </div>

        <fieldset>
          <legend className="mb-2 text-[13px] text-slate-600 dark:text-slate-400">
            {t('home.library.colorLabel')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {FOLDER_THEMES.map((key) => {
              const swatch = COURSE_COVER_THEMES[key];
              const selected = theme === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  aria-label={swatchLabel(key)}
                  title={swatchLabel(key)}
                  onClick={() => setPickedTheme(key)}
                  className={cn(
                    'flex size-11 items-center justify-center rounded-[10px] border-2 transition-colors',
                    FOCUS,
                  )}
                  style={{
                    background: swatch.tint,
                    borderColor: selected ? swatch.ink : 'transparent',
                    color: swatch.ink,
                  }}
                >
                  {selected && <Check className="size-5" aria-hidden />}
                </button>
              );
            })}
          </div>
        </fieldset>

        <fieldset>
          <legend className="mb-2 text-[13px] text-slate-600 dark:text-slate-400">
            {t('home.library.iconLabel')}
          </legend>
          <div className="flex flex-wrap gap-2">
            {FOLDER_ICONS.map((key) => {
              const Icon = FOLDER_ICON_COMPONENTS[key];
              const selected = icon === key;
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={selected}
                  aria-label={t(`home.library.icons.${key}`)}
                  title={t(`home.library.icons.${key}`)}
                  onClick={() => setPickedIcon(key)}
                  className={cn(
                    'flex size-11 items-center justify-center rounded-[10px] border transition-colors',
                    selected
                      ? 'border-[#245fe8] bg-[#e8effd] text-[#1c4cc4] dark:bg-[#245fe8]/25 dark:text-[#93b5f6]'
                      : 'border-slate-200 text-slate-600 hover:border-[#93b5f6] dark:border-white/15 dark:text-slate-300',
                    FOCUS,
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                </button>
              );
            })}
          </div>
        </fieldset>

        <div className="flex items-center gap-3" aria-hidden>
          <span
            className="flex size-11 items-center justify-center rounded-[10px]"
            style={{
              background: COURSE_COVER_THEMES[theme].tint,
              color: COURSE_COVER_THEMES[theme].ink,
            }}
          >
            <Preview className="size-5" />
          </span>
          <span className="truncate text-sm font-semibold">{name.trim() || ' '}</span>
        </div>
      </div>

      <DialogFooter>
        <button
          type="button"
          onClick={onClose}
          className={cn(
            'h-11 rounded-[10px] px-4 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/10',
            FOCUS,
          )}
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() => void submit()}
          className={cn(
            'h-11 rounded-[10px] bg-[#245fe8] px-5 text-sm font-semibold text-white hover:bg-[#1c4cc4] disabled:opacity-50',
            FOCUS,
          )}
        >
          {folder ? t('home.library.save') : t('classroom.folderCreate')}
        </button>
      </DialogFooter>
    </>
  );
}
