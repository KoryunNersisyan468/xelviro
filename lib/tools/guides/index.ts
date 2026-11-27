import type { ToolGuide } from './types';
import { DEVELOPER_GUIDES } from './developer';
import { SOCIAL_GUIDES } from './social';
import { DESIGN_GUIDES } from './design';
import { BUSINESS_GUIDES } from './business';
import { EDUCATION_GUIDES } from './education';

export type { ToolExample, ToolFaqItem, ToolGuide } from './types';

export const TOOL_GUIDES: Record<string, ToolGuide> = {
  ...DEVELOPER_GUIDES,
  ...SOCIAL_GUIDES,
  ...DESIGN_GUIDES,
  ...BUSINESS_GUIDES,
  ...EDUCATION_GUIDES,
};

export function getToolGuide(slug: string): ToolGuide | undefined {
  return TOOL_GUIDES[slug];
}
