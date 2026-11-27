import type { Locale } from '@/lib/i18n/config';

export type LocalizedText = Record<Locale, string>;

export type ToolCategoryId =
  | 'developer'
  | 'social'
  | 'image-design'
  | 'business'
  | 'education';

export interface ToolCategory {
  id: ToolCategoryId;
  slug: string;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
}

export interface ToolDefinition {
  id: string;
  slug: string;
  category: ToolCategoryId;
  icon: string;
  name: LocalizedText;
  description: LocalizedText;
  keywords: Record<Locale, string[]>;
  featured?: boolean;
  popular?: boolean;
  localOnly: boolean;
}
