'use client';

import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, ShieldCheck } from 'lucide-react';
import type { Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import {
  AD_PLACEMENT_META,
  isValidAdSlotId,
  isValidPublisherId,
  type AdPlacementId,
  type AdvertisingConfig,
} from '@/lib/advertising/config';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { AdSlot } from '@/components/ads/AdSlot';

interface AdvertisingStatus {
  publisherIdValid: boolean;
  adsTxtConfigured: boolean;
  cmpConfigured: boolean;
  gaConfigured: boolean;
}

interface AdvertisingAdminPanelProps {
  locale: Locale;
  dict: Dictionary;
  initialConfig: AdvertisingConfig;
  onSave: (payload: Record<string, unknown>) => Promise<void>;
}

const PLACEMENT_IDS: AdPlacementId[] = [
  'home-mid',
  'tools-catalog-top',
  'tool-below-output',
  'ai-below-studio',
  'blog-in-article',
  'blog-footer',
];

export function AdvertisingAdminPanel({
  locale,
  dict,
  initialConfig,
  onSave,
}: AdvertisingAdminPanelProps) {
  const [draft, setDraft] = useState<AdvertisingConfig>(initialConfig);
  const [excludedPathsText, setExcludedPathsText] = useState(
    initialConfig.excludedPaths.join(', ')
  );
  const [showPreview, setShowPreview] = useState(false);
  const [previewPlacement, setPreviewPlacement] = useState<AdPlacementId>('tool-below-output');
  const [status, setStatus] = useState<AdvertisingStatus>({
    publisherIdValid: isValidPublisherId(initialConfig.publisherId),
    adsTxtConfigured: false,
    cmpConfigured: false,
    gaConfigured: false,
  });
  const [validationError, setValidationError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    fetch('/api/advertising/config', { cache: 'no-store' })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const json = (await res.json()) as { status?: AdvertisingStatus };
        if (json.status) {
          setStatus(json.status);
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [initialConfig]);

  const pubIdClean = draft.publisherId.trim();
  const pubIdValid = pubIdClean === '' || isValidPublisherId(pubIdClean);
  const activePlacementsCount = PLACEMENT_IDS.filter(
    (id) => draft.placements[id]?.enabled
  ).length;

  const toggleExcludedTool = (slug: string) => {
    setDraft((prev) => {
      const exists = prev.excludedTools.includes(slug);
      return {
        ...prev,
        excludedTools: exists
          ? prev.excludedTools.filter((s) => s !== slug)
          : [...prev.excludedTools, slug],
      };
    });
  };

  const updatePlacement = (
    id: AdPlacementId,
    patch: Partial<AdvertisingConfig['placements'][AdPlacementId]>
  ) => {
    setDraft((prev) => ({
      ...prev,
      placements: {
        ...prev.placements,
        [id]: {
          ...prev.placements[id],
          ...patch,
        },
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (pubIdClean !== '' && !isValidPublisherId(pubIdClean)) {
      setValidationError(dict.admin.ads.publisherIdError);
      return;
    }

    for (const id of PLACEMENT_IDS) {
      const slot = draft.placements[id]?.slotId ?? '';
      if (!isValidAdSlotId(slot)) {
        setValidationError(`${dict.admin.ads.slotIdLabel} (${id}): 6–16 digits`);
        return;
      }
    }

    const parsedPaths = excludedPathsText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    const placementsPayload: Record<
      AdPlacementId,
      { enabled: boolean; slotId: string; desktop: boolean; mobile: boolean }
    > = {
      'home-mid': {
        enabled: draft.placements['home-mid'].enabled,
        slotId: draft.placements['home-mid'].slotId.trim(),
        desktop: draft.placements['home-mid'].desktop,
        mobile: draft.placements['home-mid'].mobile,
      },
      'tools-catalog-top': {
        enabled: draft.placements['tools-catalog-top'].enabled,
        slotId: draft.placements['tools-catalog-top'].slotId.trim(),
        desktop: draft.placements['tools-catalog-top'].desktop,
        mobile: draft.placements['tools-catalog-top'].mobile,
      },
      'tool-below-output': {
        enabled: draft.placements['tool-below-output'].enabled,
        slotId: draft.placements['tool-below-output'].slotId.trim(),
        desktop: draft.placements['tool-below-output'].desktop,
        mobile: draft.placements['tool-below-output'].mobile,
      },
      'ai-below-studio': {
        enabled: draft.placements['ai-below-studio'].enabled,
        slotId: draft.placements['ai-below-studio'].slotId.trim(),
        desktop: draft.placements['ai-below-studio'].desktop,
        mobile: draft.placements['ai-below-studio'].mobile,
      },
      'blog-in-article': {
        enabled: draft.placements['blog-in-article'].enabled,
        slotId: draft.placements['blog-in-article'].slotId.trim(),
        desktop: draft.placements['blog-in-article'].desktop,
        mobile: draft.placements['blog-in-article'].mobile,
      },
      'blog-footer': {
        enabled: draft.placements['blog-footer'].enabled,
        slotId: draft.placements['blog-footer'].slotId.trim(),
        desktop: draft.placements['blog-footer'].desktop,
        mobile: draft.placements['blog-footer'].mobile,
      },
    };

    setSaving(true);
    try {
      await onSave({
        type: 'updateAdvertisingConfig',
        enabled: draft.enabled,
        publisherId: pubIdClean,
        autoAds: draft.autoAds,
        requireConsent: draft.requireConsent,
        excludedPaths: parsedPaths,
        excludedTools: draft.excludedTools,
        placements: placementsPayload,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Live configuration status strip */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">{dict.admin.ads.runtimeTitle}</div>
          <div className="text-sm font-semibold font-mono text-[var(--text-primary)]">
            {draft.enabled ? dict.admin.ads.enabled : dict.admin.ads.disabled}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">{dict.admin.ads.publisherId}</div>
          <div className="text-sm font-semibold font-mono text-[var(--text-primary)]">
            {isValidPublisherId(pubIdClean) ? dict.admin.ads.validFormat : dict.admin.ads.notConfigured}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1">
          <div dir="ltr" className="text-xs text-[var(--text-muted)] text-start">{dict.admin.ads.adsTxtLabel}</div>
          <div className="text-sm font-semibold font-mono text-[var(--text-primary)]">
            {status.adsTxtConfigured ? dict.admin.ads.recordPresent : dict.admin.ads.templateOnly}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">{dict.admin.ads.consentGate}</div>
          <div className="text-sm font-semibold font-mono text-[var(--text-primary)]">
            {draft.requireConsent ? dict.admin.ads.enforced : dict.admin.ads.bypassed}
          </div>
        </div>
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-1">
          <div className="text-xs text-[var(--text-muted)]">{dict.admin.ads.activePlacements}</div>
          <div dir="ltr" className="text-sm font-semibold font-mono tabular-nums text-[var(--text-primary)] text-start">
            {activePlacementsCount} / {PLACEMENT_IDS.length}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Global settings */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div className="space-y-1">
              <h2 className="text-base font-semibold text-[var(--text-primary)]">
                {dict.admin.ads.configTitle}
              </h2>
              <p className="text-xs text-[var(--text-secondary)]">
                {dict.admin.ads.configSubtitle}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowPreview((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-strong)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)] whitespace-nowrap"
            >
              {showPreview ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              <span>{showPreview ? dict.admin.ads.hidePreview : dict.admin.ads.showPreview}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                {dict.admin.ads.publisherId}
              </label>
              <input
                dir="ltr"
                type="text"
                value={draft.publisherId}
                onChange={(e) => setDraft((d) => ({ ...d, publisherId: e.target.value }))}
                placeholder="ca-pub-0000000000000000"
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] text-left"
              />
              <p className="text-xs text-[var(--text-muted)]">
                {pubIdValid ? dict.admin.ads.publisherIdHint : dict.admin.ads.publisherIdError}
              </p>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-semibold text-[var(--text-primary)]">
                {dict.admin.ads.excludedPathsLabel}
              </label>
              <input
                dir="ltr"
                type="text"
                value={excludedPathsText}
                onChange={(e) => setExcludedPathsText(e.target.value)}
                placeholder="/pricing, /about"
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] text-left"
              />
              <p className="text-xs text-[var(--text-muted)]">
                {dict.admin.ads.excludedPathsHint}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <label className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.enabled}
                onChange={(e) => setDraft((d) => ({ ...d, enabled: e.target.checked }))}
                className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
              />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold block">{dict.admin.ads.enableGlobal}</span>
                <span className="text-xs text-[var(--text-muted)] block">
                  {dict.admin.ads.enableGlobalHint}
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.autoAds}
                onChange={(e) => setDraft((d) => ({ ...d, autoAds: e.target.checked }))}
                className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
              />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold block">{dict.admin.ads.autoAds}</span>
                <span className="text-xs text-[var(--text-muted)] block">
                  {dict.admin.ads.autoAdsHint}
                </span>
              </div>
            </label>

            <label className="flex items-start gap-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 cursor-pointer">
              <input
                type="checkbox"
                checked={draft.requireConsent}
                onChange={(e) => setDraft((d) => ({ ...d, requireConsent: e.target.checked }))}
                className="mt-0.5 h-4 w-4 accent-[var(--accent-primary)] shrink-0"
              />
              <div className="space-y-0.5">
                <span className="text-xs font-semibold block">{dict.admin.ads.requireConsent}</span>
                <span className="text-xs text-[var(--text-muted)] block">
                  {dict.admin.ads.requireConsentHint}
                </span>
              </div>
            </label>
          </div>
        </div>

        {/* Non-tracking placement preview */}
        {showPreview ? (
          <div className="rounded-xl border border-[var(--border-strong)] bg-[var(--bg-surface)] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="space-y-0.5">
                <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                  {dict.admin.ads.previewTitle}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  {dict.admin.ads.previewSubtitle}
                </p>
              </div>
              <select
                dir="ltr"
                value={previewPlacement}
                onChange={(e) => setPreviewPlacement(e.target.value as AdPlacementId)}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-mono"
              >
                {PLACEMENT_IDS.map((id) => (
                  <option key={id} value={id}>
                    {id}
                  </option>
                ))}
              </select>
            </div>
            <AdSlot placement={previewPlacement} locale={locale} dict={dict} previewOnly />
          </div>
        ) : null}

        {/* Manual placement matrix */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="border-b border-[var(--border-hairline)] px-5 py-4">
            <h2 className="text-base font-semibold text-[var(--text-primary)]">
              {dict.admin.ads.manualTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {dict.admin.ads.manualSubtitle}
            </p>
          </div>

          <div className="divide-y divide-[var(--border-hairline)]">
            {PLACEMENT_IDS.map((id) => {
              const p = draft.placements[id];
              const meta = AD_PLACEMENT_META[id];
              return (
                <div
                  key={id}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-4 p-5 items-center"
                >
                  <div className="lg:col-span-5 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[var(--text-primary)]">
                        {meta.label[locale]}
                      </span>
                      <span dir="ltr" className="font-mono text-xs text-[var(--text-muted)]">{id}</span>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)]">{meta.description[locale]}</p>
                  </div>

                  <div className="lg:col-span-3">
                    <label className="block text-[11px] font-mono text-[var(--text-muted)] mb-1">
                      {dict.admin.ads.slotIdLabel} ({meta.recommendedSize})
                    </label>
                    <input
                      dir="ltr"
                      type="text"
                      value={p.slotId}
                      onChange={(e) => updatePlacement(id, { slotId: e.target.value })}
                      placeholder="1234567890"
                      className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-left"
                    />
                  </div>

                  <div className="lg:col-span-4 flex flex-wrap items-center justify-start lg:justify-end gap-4 text-xs">
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.enabled}
                        onChange={(e) => updatePlacement(id, { enabled: e.target.checked })}
                        className="accent-[var(--accent-primary)]"
                      />
                      <span className="font-medium">{dict.admin.ads.enabled}</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.desktop}
                        onChange={(e) => updatePlacement(id, { desktop: e.target.checked })}
                        className="accent-[var(--accent-primary)]"
                      />
                      <span>{dict.admin.ads.desktop}</span>
                    </label>
                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={p.mobile}
                        onChange={(e) => updatePlacement(id, { mobile: e.target.checked })}
                        className="accent-[var(--accent-primary)]"
                      />
                      <span>{dict.admin.ads.mobile}</span>
                    </label>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Tool-level exclusions */}
        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-[var(--text-primary)]">
              {dict.admin.ads.excludeToolsTitle}
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              {dict.admin.ads.excludeToolsSubtitle}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 max-h-56 overflow-y-auto pt-1">
            {TOOL_REGISTRY.map((tool) => (
              <label
                key={tool.slug}
                className="flex items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-2 text-xs cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={draft.excludedTools.includes(tool.slug)}
                  onChange={() => toggleExcludedTool(tool.slug)}
                  className="accent-[var(--accent-primary)] shrink-0"
                />
                <span className="truncate">{tool.name[locale]}</span>
              </label>
            ))}
          </div>
        </div>

        {validationError ? (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/60 dark:bg-rose-950/20 px-4 py-3 text-xs text-rose-700 dark:text-rose-300">
            {validationError}
          </div>
        ) : null}

        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface-muted)] px-5 py-4">
          <div className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
            <ShieldCheck className="h-4 w-4 text-[var(--accent-primary)] shrink-0" />
            <span>{dict.admin.ads.telemetryNote}</span>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="h-10 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)] disabled:opacity-50 whitespace-nowrap"
          >
            {saving ? dict.admin.ads.saving : dict.admin.actions.saveConfig}
          </button>
        </div>
      </form>
    </div>
  );
}
