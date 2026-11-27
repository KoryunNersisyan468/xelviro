'use client';

import React, { useMemo, useState } from 'react';
import { Plus, Trash2, Download } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import { CopyButton } from '../ToolShell';

type CalendarStatusKey = 'planned' | 'draft' | 'scheduled' | 'published';

export function SocialWorkbench({ slug, dict }: { slug: string; dict: Dictionary }) {
  // YouTube Title
  const [ytTopic, setYtTopic] = useState('TypeScript App Router Architecture');
  const [ytAudience, setYtAudience] = useState('Full-Stack Developers');
  const [ytFormat, setYtFormat] = useState<'guide' | 'listicle' | 'opinion' | 'caseStudy'>('guide');

  // YouTube Description
  const [descSummary, setDescSummary] = useState('Step-by-step walkthrough of building modular TypeScript utilities.');
  const [descChapters, setDescChapters] = useState('00:00 Introduction\n02:15 Registry Architecture\n06:40 Client Execution\n10:20 Summary');
  const [descLinks, setDescLinks] = useState('https://toolbox.local/tools\nhttps://toolbox.local/blog');

  // Instagram Bio
  const [bioRole, setBioRole] = useState('Product Engineer & Designer');
  const [bioFocus, setBioFocus] = useState('Building browser-local developer tools');
  const [bioCta, setBioCta] = useState('Explore the workspace below');

  // Hashtag Generator
  const [hashKeywords, setHashKeywords] = useState('webdev, typescript, productivity, design');
  const [hashLimit, setHashLimit] = useState(15);

  // TikTok Caption
  const [ttHook, setTtHook] = useState('Stop uploading private JSON files to random sites.');
  const [ttTip, setTtTip] = useState('Format, validate, and decode JWT tokens directly in your browser tab.');
  const [ttTone, setTtTone] = useState<'casual' | 'professional' | 'direct' | 'inspiring'>('direct');

  // Content Calendar
  const [calendarRows, setCalendarRows] = useState<
    Array<{ id: string; date: string; platform: string; topic: string; status: CalendarStatusKey }>
  >([
    { id: '1', date: '2026-11-23', platform: 'YouTube', topic: 'JSON Formatting Workflows', status: 'scheduled' },
    { id: '2', date: '2026-11-25', platform: 'Instagram', topic: 'WCAG Color Contrast Carousel', status: 'draft' },
  ]);
  const [calDate, setCalDate] = useState('2026-11-27');
  const [calPlatform, setCalPlatform] = useState('TikTok');
  const [calTopic, setCalTopic] = useState('');

  const ytTitles = useMemo(() => {
    const t = ytTopic.trim() || 'Digital Workflows';
    const a = ytAudience.trim() || 'Creators';
    const templates: Record<typeof ytFormat, string[]> = {
      guide: [
        `How to Build ${t}`,
        `${t}: Practical Setup for ${a}`,
        `Step-by-Step ${t} Workflow`,
        `${t} Explained Clearly`,
      ],
      listicle: [
        `5 Essential ${t} Patterns for ${a}`,
        `${t} Checklist for Faster Delivery`,
        `7 Mistakes in ${t} to Avoid`,
        `Complete ${t} Reference List`,
      ],
      opinion: [
        `Inside ${t}: Architecture & Trade-offs`,
        `Why ${t} Matters More Than Speed`,
        `Reviewing ${t} for ${a}`,
        `${t}: What Actually Holds Up`,
      ],
      caseStudy: [
        `Case Study: ${t} in Production`,
        `How We Audited ${t} for ${a}`,
        `Before & After: Refactoring ${t}`,
        `Real-World Lessons From ${t}`,
      ],
    };
    return templates[ytFormat];
  }, [ytTopic, ytAudience, ytFormat]);

  if (slug === 'youtube-title-generator') {
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.topicKeyword}
            </label>
            <input
              dir="auto"
              type="text"
              value={ytTopic}
              onChange={(e) => setYtTopic(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.focusTopic}
            </label>
            <input
              dir="auto"
              type="text"
              value={ytAudience}
              onChange={(e) => setYtAudience(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.formatStyle}
            </label>
            <select
              value={ytFormat}
              onChange={(e) => setYtFormat(e.target.value as typeof ytFormat)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="guide">{dict.workbench.styleHowTo}</option>
              <option value="listicle">{dict.workbench.styleListicle}</option>
              <option value="opinion">{dict.workbench.styleOpinion}</option>
              <option value="caseStudy">{dict.workbench.styleCaseStudy}</option>
            </select>
          </div>
        </div>

        <div className="divide-y divide-[var(--border-hairline)] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          {ytTitles.map((title) => (
            <div key={title} className="flex flex-wrap items-center justify-between gap-3 p-3.5">
              <div>
                <div dir="auto" className="text-sm font-medium text-[var(--text-primary)]">{title}</div>
                <div className={`text-xs font-mono tabular-nums ltr-isolate ${title.length <= 60 ? 'text-emerald-600 dark:text-emerald-400' : 'text-amber-600 dark:text-amber-400'}`}>
                  {title.length} / 70 {dict.toolActions.characters}
                </div>
              </div>
              <CopyButton value={title} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'youtube-description-generator') {
    const compiled = `${descSummary.trim()}\n\n${descChapters.trim()}\n\n${descLinks.trim()}`.trim();
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.mainMessage}
            </label>
            <textarea
              dir="auto"
              rows={3}
              value={descSummary}
              onChange={(e) => setDescSummary(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.topicKeyword}
            </label>
            <textarea
              dir="auto"
              rows={4}
              value={descChapters}
              onChange={(e) => setDescChapters(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.channelLabel}
            </label>
            <textarea
              dir="ltr"
              rows={3}
              value={descLinks}
              onChange={(e) => setDescLinks(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-left"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] ltr-isolate">
              {compiled.length} / 5000 {dict.toolActions.characters}
            </span>
            <CopyButton value={compiled} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
          <pre dir="auto" className="h-80 overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-sm whitespace-pre-wrap font-sans">
            {compiled}
          </pre>
        </div>
      </div>
    );
  }

  if (slug === 'instagram-bio-generator') {
    const bio = `${bioRole.trim()}\n${bioFocus.trim()}\n${bioCta.trim()}`.trim();
    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.nameOrBrand}
            </label>
            <input
              dir="auto"
              type="text"
              value={bioRole}
              onChange={(e) => setBioRole(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.focusTopic}
            </label>
            <input
              dir="auto"
              type="text"
              value={bioFocus}
              onChange={(e) => setBioFocus(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.mainMessage}
            </label>
            <input
              dir="auto"
              type="text"
              value={bioCta}
              onChange={(e) => setBioCta(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className={`text-xs font-mono tabular-nums ltr-isolate ${bio.length <= 150 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {bio.length} / 150 {dict.toolActions.characters}
            </span>
            <CopyButton value={bio} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
          <pre dir="auto" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-sm whitespace-pre-wrap font-sans">
            {bio}
          </pre>
        </div>
      </div>
    );
  }

  if (slug === 'hashtag-generator') {
    const matches = hashKeywords.match(/[\p{L}\p{N}_-]+/gu) ?? [];
    const expanded = new Set<string>();
    for (const token of matches) {
      const clean = token.toLowerCase();
      if (!clean) continue;
      expanded.add(`#${clean}`);
      expanded.add(`#${clean}_tips`);
      expanded.add(`#${clean}_lab`);
    }
    const finalTags = Array.from(expanded).slice(0, hashLimit).join(' ');

    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="sm:col-span-3">
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.topicKeyword}
            </label>
            <input
              dir="auto"
              type="text"
              value={hashKeywords}
              onChange={(e) => setHashKeywords(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.countLabel}
            </label>
            <input
              type="number"
              min={3}
              max={30}
              value={hashLimit}
              onChange={(e) => setHashLimit(Math.min(30, Math.max(3, Number(e.target.value) || 10)))}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
        </div>
        <div className="flex justify-end">
          <CopyButton value={finalTags} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>
        <div dir="auto" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 font-mono text-xs leading-relaxed">
          {finalTags}
        </div>
      </div>
    );
  }

  if (slug === 'tiktok-caption-generator') {
    const tonePrefix =
      ttTone === 'casual'
        ? dict.workbench.toneCasual
        : ttTone === 'professional'
          ? dict.workbench.toneProfessional
          : ttTone === 'inspiring'
            ? dict.workbench.toneInspiring
            : dict.workbench.toneDirect;

    const caption = `${ttHook.trim()}\n\n${ttTip.trim()}\n\n[${tonePrefix}]`.trim();

    return (
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.topicKeyword}
            </label>
            <input
              dir="auto"
              type="text"
              value={ttHook}
              onChange={(e) => setTtHook(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.mainMessage}
            </label>
            <textarea
              dir="auto"
              rows={3}
              value={ttTip}
              onChange={(e) => setTtTip(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.aiPage.toneLabel}
            </label>
            <select
              value={ttTone}
              onChange={(e) => setTtTone(e.target.value as typeof ttTone)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="casual">{dict.workbench.toneCasual}</option>
              <option value="professional">{dict.workbench.toneProfessional}</option>
              <option value="direct">{dict.workbench.toneDirect}</option>
              <option value="inspiring">{dict.workbench.toneInspiring}</option>
            </select>
          </div>
        </div>
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono tabular-nums text-[var(--text-muted)] ltr-isolate">
              {caption.length} {dict.toolActions.characters}
            </span>
            <CopyButton value={caption} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
          <pre dir="auto" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-sm whitespace-pre-wrap font-sans">
            {caption}
          </pre>
        </div>
      </div>
    );
  }

  // Social Media Content Calendar
  const statusLabel = (s: CalendarStatusKey) => {
    switch (s) {
      case 'planned':
        return dict.workbench.statusPlanned;
      case 'draft':
        return dict.workbench.statusDraft;
      case 'scheduled':
        return dict.workbench.statusScheduled;
      case 'published':
        return dict.workbench.statusPublished;
    }
  };

  const addCalRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!calTopic.trim()) return;
    setCalendarRows((prev) => [
      ...prev,
      { id: String(Date.now()), date: calDate, platform: calPlatform, topic: calTopic.trim(), status: 'planned' },
    ]);
    setCalTopic('');
  };

  const exportCsv = () => {
    const header = `${dict.workbench.dateLabel},${dict.workbench.channelLabel},${dict.workbench.topicLabel},${dict.workbench.statusLabel}`;
    const csv = [
      header,
      ...calendarRows.map((r) => `${r.date},"${r.platform}","${r.topic.replace(/"/g, '""')}","${statusLabel(r.status)}"`),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content-calendar.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <form onSubmit={addCalRow} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
        <div className="sm:col-span-3">
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.dateLabel}</label>
          <input
            dir="ltr"
            type="date"
            value={calDate}
            onChange={(e) => setCalDate(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-mono"
          />
        </div>
        <div className="sm:col-span-3">
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.channelLabel}</label>
          <select
            value={calPlatform}
            onChange={(e) => setCalPlatform(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
          >
            <option>YouTube</option>
            <option>Instagram</option>
            <option>TikTok</option>
            <option>LinkedIn</option>
            <option>Blog</option>
          </select>
        </div>
        <div className="sm:col-span-4">
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.topicLabel}</label>
          <input
            dir="auto"
            type="text"
            value={calTopic}
            onChange={(e) => setCalTopic(e.target.value)}
            placeholder={dict.workbench.topicLabel}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div className="sm:col-span-2">
          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>{dict.toolActions.addItem}</span>
          </button>
        </div>
      </form>

      <div className="flex justify-end">
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium hover:border-[var(--border-strong)]"
        >
          <Download className="h-3.5 w-3.5" />
          <span>{dict.toolActions.exportCsv}</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-[var(--border-hairline)]">
        <table className="w-full text-start text-xs">
          <thead className="bg-[var(--bg-surface-muted)] text-[var(--text-secondary)]">
            <tr>
              <th className="px-4 py-2.5 font-medium text-start">{dict.workbench.dateLabel}</th>
              <th className="px-4 py-2.5 font-medium text-start">{dict.workbench.channelLabel}</th>
              <th className="px-4 py-2.5 font-medium text-start">{dict.workbench.topicLabel}</th>
              <th className="px-4 py-2.5 font-medium text-start">{dict.workbench.statusLabel}</th>
              <th className="px-4 py-2.5 text-end font-medium">{dict.admin.labels.actions}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-hairline)] bg-[var(--bg-canvas)]">
            {calendarRows.map((row) => (
              <tr key={row.id}>
                <td dir="ltr" className="px-4 py-2.5 font-mono tabular-nums text-start">{row.date}</td>
                <td className="px-4 py-2.5 font-medium">{row.platform}</td>
                <td dir="auto" className="px-4 py-2.5">{row.topic}</td>
                <td className="px-4 py-2.5">
                  <select
                    value={row.status}
                    onChange={(e) =>
                      setCalendarRows((prev) =>
                        prev.map((r) => (r.id === row.id ? { ...r, status: e.target.value as CalendarStatusKey } : r))
                      )
                    }
                    className="rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 py-1 text-xs"
                  >
                    <option value="planned">{dict.workbench.statusPlanned}</option>
                    <option value="draft">{dict.workbench.statusDraft}</option>
                    <option value="scheduled">{dict.workbench.statusScheduled}</option>
                    <option value="published">{dict.workbench.statusPublished}</option>
                  </select>
                </td>
                <td className="px-4 py-2.5 text-end">
                  <button
                    type="button"
                    onClick={() => setCalendarRows((prev) => prev.filter((r) => r.id !== row.id))}
                    aria-label={dict.toolActions.remove}
                    className="text-[var(--text-muted)] hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
