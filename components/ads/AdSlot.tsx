'use client';

import React, { useEffect, useRef } from 'react';
import {
  AD_PLACEMENT_META,
  isValidAdSlotId,
  type AdPlacementId,
} from '@/lib/advertising/config';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import { useAdvertising } from '@/components/ads/AdSenseProvider';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

interface AdSlotProps {
  placement: AdPlacementId;
  locale: Locale;
  dict: Dictionary;
  previewOnly?: boolean;
  className?: string;
}

export function AdSlot({
  placement,
  locale,
  dict,
  previewOnly = false,
  className = '',
}: AdSlotProps) {
  const { config, adsAllowedOnCurrentRoute } = useAdvertising();
  const pushedRef = useRef(false);
  const placementConfig = config.placements[placement];

  useEffect(() => {
    if (previewOnly) return;
    if (!adsAllowedOnCurrentRoute) return;
    if (!placementConfig?.enabled) return;
    if (!placementConfig.slotId || !isValidAdSlotId(placementConfig.slotId)) return;
    if (pushedRef.current) return;

    try {
      pushedRef.current = true;
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
    } catch {
      // ignore adblocker or script pending errors gracefully
    }
  }, [
    previewOnly,
    adsAllowedOnCurrentRoute,
    placementConfig?.enabled,
    placementConfig?.slotId,
  ]);

  if (previewOnly) {
    const meta = AD_PLACEMENT_META[placement];
    return (
      <div
        className={`rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-surface-muted)] p-4 text-center space-y-1 ${className}`}
        style={{ minHeight: `${placementConfig?.minHeightPx ?? 90}px` }}
      >
        <div className="text-xs font-semibold text-[var(--text-primary)]">
          {meta.label[locale]} · <span className="font-mono">{placement}</span>
        </div>
        <div className="text-xs text-[var(--text-secondary)]">
          {meta.recommendedSize} · {dict.admin.ads.desktop}: {placementConfig?.desktop ? dict.admin.ads.enabled : dict.admin.ads.disabled} · {dict.admin.ads.mobile}:{' '}
          {placementConfig?.mobile ? dict.admin.ads.enabled : dict.admin.ads.disabled}
        </div>
        <div className="text-xs text-[var(--text-muted)]">{dict.advertising.previewBanner}</div>
      </div>
    );
  }

  // Never render fake placeholders in production when disabled, unconsented, or excluded
  if (!adsAllowedOnCurrentRoute) return null;
  if (!placementConfig || !placementConfig.enabled) return null;
  if (!placementConfig.desktop && !placementConfig.mobile) return null;
  if (!placementConfig.slotId || !isValidAdSlotId(placementConfig.slotId)) return null;

  const responsiveVisibility =
    placementConfig.desktop && placementConfig.mobile
      ? 'block'
      : placementConfig.desktop
        ? 'hidden md:block'
        : 'block md:hidden';

  return (
    <aside
      aria-label={dict.advertising.adLabel}
      className={`${responsiveVisibility} my-8 border-y border-[var(--border-hairline)] bg-[var(--bg-surface)]/50 py-4 px-3 ${className}`}
    >
      <div className="mx-auto max-w-4xl space-y-2">
        <p className="text-[11px] font-mono text-[var(--text-muted)] text-center">
          {dict.advertising.adLabel}
        </p>
        <div
          className="flex items-center justify-center overflow-hidden"
          style={{ minHeight: `${placementConfig.minHeightPx}px` }}
        >
          <ins
            className="adsbygoogle block w-full"
            style={{ display: 'block' }}
            data-ad-client={config.publisherId}
            data-ad-slot={placementConfig.slotId}
            data-ad-format={placementConfig.format}
            data-full-width-responsive="true"
          />
        </div>
      </div>
    </aside>
  );
}
