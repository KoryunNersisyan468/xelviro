'use client';

import React, { useCallback, useEffect, useState } from 'react';
import { LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/config';
import type { Dictionary } from '@/lib/i18n/types';
import type {
  AIUsageLog,
  Announcement,
  CategoryOverride,
  ContactMessage,
  ErrorLogRecord,
  PlatformConfig,
  PublicUser,
  ToolRuntimeConfig,
} from '@/lib/server/store';
import type { BlogArticle } from '@/lib/blog/posts';
import type { AdvertisingConfig } from '@/lib/advertising/config';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { AdvertisingAdminPanel } from '@/components/admin/AdvertisingAdminPanel';

interface AdminPayload {
  metrics: {
    totalUsers: number;
    activeTools: number;
    totalToolRuns: number;
    aiRequests: number;
  };
  users: PublicUser[];
  toolConfigs: Record<string, ToolRuntimeConfig>;
  categoryOverrides: Record<string, CategoryOverride>;
  blogPosts: BlogArticle[];
  aiLogs: AIUsageLog[];
  platformConfig: PlatformConfig;
  advertisingConfig: AdvertisingConfig;
  announcements: Announcement[];
  contactMessages: ContactMessage[];
  errorLogs: ErrorLogRecord[];
}

type AdminTab =
  | 'overview'
  | 'users'
  | 'tools'
  | 'categories'
  | 'blog'
  | 'aiStats'
  | 'config'
  | 'advertising'
  | 'announcements'
  | 'moderation';

function getAnnouncementText(a: Announcement, locale: Locale): string {
  const fromMap = a.titles?.[locale]?.trim();
  if (fromMap) return fromMap;
  if (locale === 'ru' && a.titleRu?.trim()) return a.titleRu;
  if (locale === 'hy' && a.titleHy?.trim()) return a.titleHy;
  return a.titleEn;
}

export function AdminConsoleClient({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const [tab, setTab] = useState<AdminTab>('overview');
  const [data, setData] = useState<AdminPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [configDraft, setConfigDraft] = useState<PlatformConfig>({
    aiRateLimitPerMinute: 15,
    aiMaxInputChars: 12000,
    maintenanceMode: false,
    allowRegistrations: true,
  });

  const [annForm, setAnnForm] = useState({ titleEn: '', titleRu: '', titleHy: '' });
  const [blogForm, setBlogForm] = useState({
    slug: '',
    titleEn: '',
    titleRu: '',
    titleHy: '',
    excerptEn: '',
    excerptRu: '',
    excerptHy: '',
    bodyEn: '',
    bodyRu: '',
    bodyHy: '',
  });

  const loadData = useCallback(async () => {
    try {
      const res = await fetch('/api/admin', { cache: 'no-store' });
      if (res.ok) {
        const json = (await res.json()) as AdminPayload;
        setData(json);
        setConfigDraft(json.platformConfig);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/admin', { cache: 'no-store' })
      .then(async (res) => {
        if (!active || !res.ok) return;
        const json = (await res.json()) as AdminPayload;
        setData(json);
        setConfigDraft(json.platformConfig);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const sendCommand = async (payload: Record<string, unknown>) => {
    setStatusMsg(null);
    const res = await fetch('/api/admin', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      setStatusMsg(dict.admin.updatedStatus);
      await loadData();
    }
  };

  if (loading && !data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[var(--text-secondary)]">
        {dict.admin.loading}
      </div>
    );
  }

  if (!data) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-rose-600">
        {dict.admin.unauthorized}
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string }> = [
    { id: 'overview', label: dict.admin.tabs.overview },
    { id: 'users', label: dict.admin.tabs.users },
    { id: 'tools', label: dict.admin.tabs.tools },
    { id: 'categories', label: dict.admin.tabs.categories },
    { id: 'blog', label: dict.admin.tabs.blog },
    { id: 'aiStats', label: dict.admin.tabs.aiStats },
    { id: 'config', label: dict.admin.tabs.config },
    { id: 'advertising', label: dict.admin.tabs.advertising },
    { id: 'announcements', label: dict.admin.tabs.announcements },
    { id: 'moderation', label: dict.admin.tabs.moderation },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{dict.admin.title}</h1>
          <p className="text-sm text-[var(--text-secondary)]">{dict.admin.subtitle}</p>
        </div>
        {statusMsg ? (
          <span className="font-mono text-xs text-emerald-600 dark:text-emerald-400">{statusMsg}</span>
        ) : null}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`h-9 px-3.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 ${
              tab === t.id
                ? 'border-[var(--text-primary)] bg-[var(--text-primary)] text-[var(--bg-canvas)]'
                : 'border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Overview */}
      {tab === 'overview' ? (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { label: dict.admin.metrics.totalUsers, val: data.metrics.totalUsers },
            { label: dict.admin.metrics.activeTools, val: data.metrics.activeTools },
            { label: dict.admin.metrics.totalToolRuns, val: data.metrics.totalToolRuns },
            { label: dict.admin.metrics.aiRequests, val: data.metrics.aiRequests },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
              <div className="text-xs text-[var(--text-muted)]">{m.label}</div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums">{m.val}</div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Users */}
      {tab === 'users' ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full text-start text-xs">
            <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.name}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.email}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.role}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.status}</th>
                <th className="px-4 py-3 text-end font-medium">{dict.admin.labels.actions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {data.users.map((u) => (
                <tr key={u.id}>
                  <td className="px-4 py-3 font-medium">{u.displayName}</td>
                  <td dir="ltr" className="px-4 py-3 font-mono text-start">{u.email}</td>
                  <td className="px-4 py-3 font-mono">{u.role}</td>
                  <td className="px-4 py-3">
                    {u.isActive ? dict.admin.labels.active : dict.admin.labels.suspended}
                  </td>
                  <td className="px-4 py-3 text-end space-x-2">
                    <button
                      type="button"
                      onClick={() => sendCommand({ type: 'toggleUserRole', userId: u.id })}
                      className="rounded border border-[var(--border-hairline)] px-2.5 py-1 hover:border-[var(--accent-primary)]"
                    >
                      {dict.admin.actions.toggleRole}
                    </button>
                    <button
                      type="button"
                      onClick={() => sendCommand({ type: 'toggleUserActive', userId: u.id })}
                      className="rounded border border-[var(--border-hairline)] px-2.5 py-1 hover:border-rose-500"
                    >
                      {dict.admin.actions.toggleStatus}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Tools */}
      {tab === 'tools' ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full text-start text-xs">
            <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.instrument}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.category}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.runs}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.actions.toggleEnabled}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.actions.toggleFeatured}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {TOOL_REGISTRY.map((t) => {
                const cfg = data.toolConfigs[t.slug];
                const catName =
                  TOOL_CATEGORIES.find((c) => c.id === t.category)?.name[locale] ?? t.category;
                return (
                  <tr key={t.slug}>
                    <td className="px-4 py-2.5 font-medium">{t.name[locale]}</td>
                    <td className="px-4 py-2.5 text-[var(--text-muted)]">{catName}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">{cfg?.usageCount ?? 0}</td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          sendCommand({
                            type: 'updateToolConfig',
                            slug: t.slug,
                            enabled: !(cfg?.enabled ?? true),
                          })
                        }
                        className={`rounded px-2.5 py-1 font-mono text-xs ${
                          cfg?.enabled !== false ? 'bg-emerald-600 text-white' : 'bg-[var(--bg-surface-muted)]'
                        }`}
                      >
                        {cfg?.enabled !== false ? dict.admin.ads.enabled : dict.admin.ads.disabled}
                      </button>
                    </td>
                    <td className="px-4 py-2.5">
                      <button
                        type="button"
                        onClick={() =>
                          sendCommand({
                            type: 'updateToolConfig',
                            slug: t.slug,
                            featured: !(cfg?.featured ?? false),
                          })
                        }
                        className={`rounded px-2.5 py-1 font-mono text-xs ${
                          cfg?.featured ? 'bg-[var(--accent-primary)] text-white' : 'bg-[var(--bg-surface-muted)]'
                        }`}
                      >
                        {cfg?.featured ? dict.admin.actions.toggleFeatured : '—'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Categories */}
      {tab === 'categories' ? (
        <div className="space-y-3">
          {Object.values(data.categoryOverrides).map((cat) => (
            <CategoryEditorRow
              key={cat.id}
              cat={cat}
              saveLabel={dict.admin.labels.save}
              onSave={(next) => sendCommand({ type: 'updateCategory', ...next })}
            />
          ))}
        </div>
      ) : null}

      {/* Blog CMS */}
      {tab === 'blog' ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendCommand({ type: 'createBlogPost', ...blogForm });
              setBlogForm({
                slug: '',
                titleEn: '',
                titleRu: '',
                titleHy: '',
                excerptEn: '',
                excerptRu: '',
                excerptHy: '',
                bodyEn: '',
                bodyRu: '',
                bodyHy: '',
              });
            }}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <h2 className="text-sm font-semibold">{dict.admin.actions.publishPost}</h2>
            <input
              dir="ltr"
              type="text"
              required
              placeholder="article-slug"
              value={blogForm.slug}
              onChange={(e) => setBlogForm((f) => ({ ...f, slug: e.target.value }))}
              className="h-9 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-left"
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Title (EN)"
                value={blogForm.titleEn}
                onChange={(e) => setBlogForm((f) => ({ ...f, titleEn: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Title (RU)"
                value={blogForm.titleRu}
                onChange={(e) => setBlogForm((f) => ({ ...f, titleRu: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Title (HY)"
                value={blogForm.titleHy}
                onChange={(e) => setBlogForm((f) => ({ ...f, titleHy: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Excerpt (EN)"
                value={blogForm.excerptEn}
                onChange={(e) => setBlogForm((f) => ({ ...f, excerptEn: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Excerpt (RU)"
                value={blogForm.excerptRu}
                onChange={(e) => setBlogForm((f) => ({ ...f, excerptRu: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="Excerpt (HY)"
                value={blogForm.excerptHy}
                onChange={(e) => setBlogForm((f) => ({ ...f, excerptHy: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <textarea
                required
                rows={4}
                placeholder="Body (EN)"
                value={blogForm.bodyEn}
                onChange={(e) => setBlogForm((f) => ({ ...f, bodyEn: e.target.value }))}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-xs"
              />
              <textarea
                required
                rows={4}
                placeholder="Body (RU)"
                value={blogForm.bodyRu}
                onChange={(e) => setBlogForm((f) => ({ ...f, bodyRu: e.target.value }))}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-xs"
              />
              <textarea
                required
                rows={4}
                placeholder="Body (HY)"
                value={blogForm.bodyHy}
                onChange={(e) => setBlogForm((f) => ({ ...f, bodyHy: e.target.value }))}
                className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-2.5 text-xs"
              />
            </div>
            <button type="submit" className="h-9 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white">
              {dict.admin.actions.publishPost}
            </button>
          </form>

          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {data.blogPosts.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-xs">
                <div>
                  <div className="font-semibold">{p.title[locale] || p.title.en}</div>
                  <div dir="ltr" className="font-mono text-[var(--text-muted)] text-start">
                    /{p.slug} · {p.publishedAt}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => sendCommand({ type: 'toggleBlogPublished', id: p.id })}
                    className="rounded border border-[var(--border-hairline)] px-2.5 py-1"
                  >
                    {p.published ? dict.admin.labels.published : dict.admin.labels.draft}
                  </button>
                  <button
                    type="button"
                    onClick={() => sendCommand({ type: 'deleteBlogPost', id: p.id })}
                    className="rounded border border-rose-300 px-2.5 py-1 text-rose-600"
                  >
                    {dict.admin.actions.deleteItem}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* AI Usage Statistics */}
      {tab === 'aiStats' ? (
        <div className="overflow-x-auto rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <table className="w-full text-start text-xs">
            <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
              <tr>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.module}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.model}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.locale}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.chars}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.status}</th>
                <th className="px-4 py-3 font-medium text-start">{dict.admin.labels.time}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {data.aiLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-[var(--text-muted)]">
                    {dict.admin.labels.noAiLogs}
                  </td>
                </tr>
              ) : (
                data.aiLogs.map((log) => (
                  <tr key={log.id}>
                    <td dir="ltr" className="px-4 py-2.5 font-mono text-start">{log.moduleSlug}</td>
                    <td dir="ltr" className="px-4 py-2.5 font-mono text-start">{log.model}</td>
                    <td className="px-4 py-2.5 font-mono uppercase">{log.locale}</td>
                    <td className="px-4 py-2.5 font-mono tabular-nums">{log.promptChars}</td>
                    <td className="px-4 py-2.5 font-mono">{log.status}</td>
                    <td dir="ltr" className="px-4 py-2.5 font-mono tabular-nums text-[var(--text-muted)] text-start">
                      {log.createdAt.slice(0, 19).replace('T', ' ')}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      ) : null}

      {/* Platform Config */}
      {tab === 'config' ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendCommand({ type: 'updatePlatformConfig', ...configDraft });
          }}
          className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 space-y-4 max-w-xl"
        >
          <div>
            <label className="block text-xs font-medium mb-1">{dict.admin.labels.aiRateLimitLabel}</label>
            <input
              dir="ltr"
              type="number"
              min={1}
              max={120}
              value={configDraft.aiRateLimitPerMinute}
              onChange={(e) =>
                setConfigDraft((c) => ({ ...c, aiRateLimitPerMinute: Number(e.target.value) || 15 }))
              }
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium mb-1">{dict.admin.labels.aiMaxInputLabel}</label>
            <input
              dir="ltr"
              type="number"
              min={500}
              max={32000}
              value={configDraft.aiMaxInputChars}
              onChange={(e) =>
                setConfigDraft((c) => ({ ...c, aiMaxInputChars: Number(e.target.value) || 12000 }))
              }
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm"
            />
          </div>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={configDraft.allowRegistrations}
              onChange={(e) => setConfigDraft((c) => ({ ...c, allowRegistrations: e.target.checked }))}
              className="accent-[var(--accent-primary)]"
            />
            <span>{dict.admin.labels.allowRegistrationsLabel}</span>
          </label>
          <label className="flex items-center gap-2 text-xs cursor-pointer">
            <input
              type="checkbox"
              checked={configDraft.maintenanceMode}
              onChange={(e) => setConfigDraft((c) => ({ ...c, maintenanceMode: e.target.checked }))}
              className="accent-[var(--accent-primary)]"
            />
            <span>{dict.admin.labels.maintenanceModeLabel}</span>
          </label>
          <button type="submit" className="h-10 rounded-lg bg-[var(--accent-primary)] px-5 text-xs font-semibold text-white">
            {dict.admin.actions.saveConfig}
          </button>
        </form>
      ) : null}

      {/* Advertising */}
      {tab === 'advertising' ? (
        <AdvertisingAdminPanel
          locale={locale}
          dict={dict}
          initialConfig={data.advertisingConfig}
          onSave={sendCommand}
        />
      ) : null}

      {/* Announcements */}
      {tab === 'announcements' ? (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void sendCommand({ type: 'createAnnouncement', ...annForm });
              setAnnForm({ titleEn: '', titleRu: '', titleHy: '' });
            }}
            className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="EN"
                value={annForm.titleEn}
                onChange={(e) => setAnnForm((a) => ({ ...a, titleEn: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="RU"
                value={annForm.titleRu}
                onChange={(e) => setAnnForm((a) => ({ ...a, titleRu: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
              <input
                type="text"
                required
                placeholder="HY"
                value={annForm.titleHy}
                onChange={(e) => setAnnForm((a) => ({ ...a, titleHy: e.target.value }))}
                className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
              />
            </div>
            <button type="submit" className="h-9 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white">
              {dict.admin.actions.createAnnouncement}
            </button>
          </form>

          <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
            {data.announcements.map((a) => (
              <div key={a.id} className="flex items-center justify-between px-4 py-3 text-xs">
                <span dir="auto">{getAnnouncementText(a, locale)}</span>
                <button
                  type="button"
                  onClick={() => sendCommand({ type: 'toggleAnnouncement', id: a.id })}
                  className="rounded border border-[var(--border-hairline)] px-2.5 py-1"
                >
                  {a.active ? dict.admin.labels.active : dict.admin.labels.inactive}
                </button>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {/* Moderation & Error Monitoring */}
      {tab === 'moderation' ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="text-sm font-semibold">{dict.admin.labels.contactSubmissions}</h2>
            {data.contactMessages.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{dict.admin.labels.noMessages}</p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)]">
                {data.contactMessages.map((m) => (
                  <div key={m.id} className="py-3 space-y-1 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold">{m.subject}</span>
                      <button
                        type="button"
                        onClick={() => sendCommand({ type: 'resolveMessage', id: m.id })}
                        className="rounded border border-[var(--border-hairline)] px-2 py-0.5"
                      >
                        {m.resolved ? dict.admin.labels.resolved : dict.admin.actions.resolveMessage}
                      </button>
                    </div>
                    <div className="text-[var(--text-muted)]">
                      {m.name} (<span dir="ltr">{m.email}</span>)
                    </div>
                    <p dir="auto" className="text-[var(--text-secondary)]">{m.message}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3">
            <h2 className="text-sm font-semibold">{dict.admin.labels.serverErrorMonitoring}</h2>
            {data.errorLogs.length === 0 ? (
              <p className="text-xs text-[var(--text-muted)]">{dict.admin.labels.noRuntimeErrors}</p>
            ) : (
              <div className="divide-y divide-[var(--border-hairline)] font-mono text-xs">
                {data.errorLogs.map((e) => (
                  <div key={e.id} className="py-2.5 space-y-1">
                    <div dir="ltr" className="text-rose-600 text-start">{e.source}</div>
                    <div dir="ltr" className="text-[var(--text-secondary)] text-start">{e.message}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

function CategoryEditorRow({
  cat,
  saveLabel,
  onSave,
}: {
  cat: CategoryOverride;
  saveLabel: string;
  onSave: (next: CategoryOverride) => Promise<void>;
}) {
  const [draft, setDraft] = useState<CategoryOverride>(() => {
    const initialNames: Partial<Record<Locale, string>> = {};
    for (const loc of LOCALES) {
      initialNames[loc] =
        cat.names?.[loc] ?? (loc === 'en' ? cat.nameEn : loc === 'ru' ? cat.nameRu : loc === 'hy' ? cat.nameHy : '');
    }
    return {
      ...cat,
      names: initialNames,
    };
  });

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 space-y-3">
      <div className="flex items-center justify-between">
        <span dir="ltr" className="font-mono text-xs text-[var(--text-muted)]">{cat.id}</span>
        <button
          type="button"
          onClick={() => onSave(draft)}
          className="h-8 rounded bg-[var(--text-primary)] px-3 text-xs font-medium text-[var(--bg-canvas)]"
        >
          {saveLabel}
        </button>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
        {LOCALES.map((loc) => (
          <div key={loc}>
            <label className="block text-[10px] font-mono text-[var(--text-muted)] mb-1">
              {LOCALE_META[loc].shortLabel} ({LOCALE_META[loc].nativeName})
            </label>
            <input
              dir={LOCALE_META[loc].dir}
              type="text"
              value={draft.names?.[loc] ?? ''}
              onChange={(e) => {
                const v = e.target.value;
                setDraft((d) => ({
                  ...d,
                  nameEn: loc === 'en' ? v : d.nameEn,
                  nameRu: loc === 'ru' ? v : d.nameRu,
                  nameHy: loc === 'hy' ? v : d.nameHy,
                  names: { ...(d.names ?? {}), [loc]: v },
                }));
              }}
              className="h-9 w-full rounded border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 text-xs"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
