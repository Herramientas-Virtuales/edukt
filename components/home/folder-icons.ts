import {
  BookOpen,
  Briefcase,
  Calculator,
  Code,
  FlaskConical,
  Globe,
  GraduationCap,
  HeartPulse,
  Languages,
  Music,
  Palette,
  Scale,
  type LucideIcon,
} from 'lucide-react';

import { coverThemeFor } from '@/lib/brand/cover-theme';
import type { CourseCoverTheme } from '@/components/course-cover/course-cover';
import type { FolderIcon } from '@/lib/folder-appearance';
import type { FolderRecord } from '@/lib/types/folder';

export const FOLDER_ICON_COMPONENTS: Record<FolderIcon, LucideIcon> = {
  BookOpen,
  Calculator,
  Code,
  FlaskConical,
  Languages,
  Palette,
  Music,
  Globe,
  Briefcase,
  HeartPulse,
  Scale,
  GraduationCap,
};

/** The icon suggested for a colour until the owner picks one. */
export const DEFAULT_ICON_FOR_THEME: Record<CourseCoverTheme, FolderIcon> = {
  mat: 'Calculator',
  prog: 'Code',
  cie: 'FlaskConical',
  idi: 'Languages',
  gen: 'BookOpen',
};

/** A folder's colour and icon: the saved ones, else the keyword theme and the initial letter. */
export function folderLook(folder: Pick<FolderRecord, 'name' | 'theme' | 'icon'>): {
  theme: CourseCoverTheme;
  icon: FolderIcon | undefined;
} {
  return { theme: folder.theme ?? coverThemeFor(folder.name), icon: folder.icon };
}
