import type { ToolDefinition } from './types';
import { DEV_AND_SOCIAL_TOOLS } from './registry/devAndSocial';
import { DESIGN_BIZ_EDU_TOOLS } from './registry/designBizEdu';

export const TOOL_REGISTRY: ToolDefinition[] = [
  ...DEV_AND_SOCIAL_TOOLS,
  ...DESIGN_BIZ_EDU_TOOLS,
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return TOOL_REGISTRY.find((t) => t.slug === slug);
}

export function getToolsByCategory(category: string): ToolDefinition[] {
  return TOOL_REGISTRY.filter((t) => t.category === category);
}
