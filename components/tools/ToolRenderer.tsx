'use client';

import React from 'react';
import dynamic from 'next/dynamic';
import type { Dictionary } from '@/lib/i18n/types';
import type { ToolDefinition } from '@/lib/tools/types';

function WorkbenchSkeleton() {
  return (
    <div
      aria-busy="true"
      className="min-h-[260px] flex items-center justify-center rounded-lg border border-dashed border-[var(--border-hairline)] bg-[var(--bg-canvas)]/40 p-8"
    >
      <div className="h-6 w-40 animate-pulse rounded bg-[var(--bg-surface-muted)]" />
    </div>
  );
}

const DeveloperWorkbench = dynamic(
  () => import('./workbenches/DeveloperTools').then((m) => m.DeveloperWorkbench),
  { loading: () => <WorkbenchSkeleton /> }
);
const SocialWorkbench = dynamic(
  () => import('./workbenches/SocialTools').then((m) => m.SocialWorkbench),
  { loading: () => <WorkbenchSkeleton /> }
);
const DesignWorkbench = dynamic(
  () => import('./workbenches/DesignTools').then((m) => m.DesignWorkbench),
  { loading: () => <WorkbenchSkeleton /> }
);
const BusinessWorkbench = dynamic(
  () => import('./workbenches/BusinessTools').then((m) => m.BusinessWorkbench),
  { loading: () => <WorkbenchSkeleton /> }
);
const EducationWorkbench = dynamic(
  () => import('./workbenches/EducationTools').then((m) => m.EducationWorkbench),
  { loading: () => <WorkbenchSkeleton /> }
);

export function ToolRenderer({ tool, dict }: { tool: ToolDefinition; dict: Dictionary }) {
  switch (tool.category) {
    case 'developer':
      return <DeveloperWorkbench slug={tool.slug} dict={dict} />;
    case 'social':
      return <SocialWorkbench slug={tool.slug} dict={dict} />;
    case 'image-design':
      return <DesignWorkbench slug={tool.slug} dict={dict} />;
    case 'business':
      return <BusinessWorkbench slug={tool.slug} dict={dict} />;
    case 'education':
      return <EducationWorkbench slug={tool.slug} dict={dict} />;
  }
}
