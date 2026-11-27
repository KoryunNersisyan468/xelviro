import type { Locale } from '@/lib/i18n/config';

export interface ToolExample {
  input: Record<Locale, string>;
  output: Record<Locale, string>;
  note: Record<Locale, string>;
}

export interface ToolFaqItem {
  question: Record<Locale, string>;
  answer: Record<Locale, string>;
}

export interface ToolGuide {
  slug: string;
  seoTitle: Record<Locale, string>;
  seoDescription: Record<Locale, string>;
  explanation: Record<Locale, string>;
  howToSteps: Record<Locale, string[]>;
  example: ToolExample;
  faqs: ToolFaqItem[];
  relatedBlogSlugs: string[];
}
