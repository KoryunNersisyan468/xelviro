'use client';

import React, { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import {
  computeTextDiff,
  computeWebCryptoHash,
  convertCsvToJson,
  decodeBase64Utf8,
  decodeJwtToken,
  describeAndComputeCron,
  encodeBase64Utf8,
  formatCssCode,
  formatHtmlCode,
  formatJsCode,
  formatSqlCode,
  formatXmlCode,
  formatYamlCode,
  generateUuidV4,
  generateUuidV7,
  parseMarkdownToHtml,
  processJson,
  processUrlEncoding,
  testRegex,
  yamlToJson,
} from '@/lib/tools/engines/developer';
import { CodeHighlightSurface } from '@/components/common/CodeHighlightSurface';
import { CopyButton } from '../ToolShell';

const SAMPLE_JSON = `{
  "service": "xelviro",
  "version": 2,
  "active": true,
  "locales": ["en", "ru", "hy", "es", "zh-CN", "hi", "ar", "fr", "de", "pt", "ja", "ko", "it"],
  "limits": { "maxChars": 12000, "rpm": 15 }
}`;

const SAMPLE_JWT =
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c3JfMDEiLCJuYW1lIjoiS29yeXVuIiwicm9sZSI6ImVuZ2luZWVyIiwiaWF0IjoxNzMxMDAwMDAwfQ.signature_preview_only';

const INITIAL_UUIDS = [
  '550e8400-e29b-41d4-a716-446655440000',
  '7b9f3c10-8e2a-4b6d-9f11-1c3a5e7b9d02',
  'c4a2e8f1-3d5b-4a7c-8e9f-0b2d4f6a8c1e',
  '9f1e2d3c-4b5a-4968-8765-4321fedcba98',
  '123e4567-e89b-42d3-a456-426614174000',
];

const SAMPLE_MARKDOWN = `# XELVIRO Release Notes

Write structured **Markdown** with \`inline code\`, lists, and tables.

- Browser-local execution
- 13 global languages
- Zero tracking payloads

| Module | Count | Mode |
| --- | --- | --- |
| Utilities | 50 | Client |
| AI Studio | 8 | Server Proxy |`;

const SAMPLE_XML = `<workspace name="XELVIRO" version="2.0"><modules><item id="1">JSON Formatter</item><item id="2">XML Formatter</item></modules></workspace>`;

const SAMPLE_YAML = `service: xelviro
version: 2
active: true
locales:
  - en
  - de
  - ja
limits:
  maxChars: 12000
  rpm: 15`;

const SAMPLE_SQL = `select u.id, u.display_name, count(t.id) as usage_count from users u inner join usage_logs t on t.user_id = u.id where u.active = true and t.locale in ('en', 'de', 'ja') group by u.id, u.display_name order by usage_count desc limit 20;`;

const SAMPLE_CSV = `id,tool,category,local
1,JSON Formatter,developer,true
2,Word Counter,business,true
3,Pomodoro Timer,education,true`;

const CODE_SAMPLES: Record<string, string> = {
  'html-formatter': '<section class="lab"><h1>XELVIRO</h1><p>Local instruments.</p></section>',
  'css-formatter': '.panel{display:flex;gap:16px;background:#f5f6f8;color:#07182c;}',
  'javascript-formatter': 'function sum(a,b){if(!a)return b;return a+b;}',
};

export function DeveloperWorkbench({ slug, dict }: { slug: string; dict: Dictionary }) {
  // 1-3: JSON tools
  const [jsonInput, setJsonInput] = useState(SAMPLE_JSON);
  const [indent, setIndent] = useState(2);
  const [sortKeys, setSortKeys] = useState(false);

  // 4: Base64
  const [b64Mode, setB64Mode] = useState<'encode' | 'decode'>('encode');
  const [b64UrlSafe, setB64UrlSafe] = useState(false);
  const [b64Input, setB64Input] = useState('XELVIRO · Բարև · Привет · مرحبا');

  // 5: JWT
  const [jwtInput, setJwtInput] = useState(SAMPLE_JWT);

  // 6: UUID (deterministic initial list prevents SSR/CSR hydration mismatch)
  const [uuidVersion, setUuidVersion] = useState<'v4' | 'v7'>('v4');
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [uuids, setUuids] = useState<string[]>(INITIAL_UUIDS);

  // 7: Regex
  const [regexPattern, setRegexPattern] = useState('([a-zA-Z0-9._-]+)@([a-zA-Z0-9.-]+\\.[a-zA-Z]{2,})');
  const [regexFlags, setRegexFlags] = useState('gi');
  const [regexTarget, setRegexTarget] = useState(
    'Contact engineering@xelviro.dev or support@xelviro.example for verification.'
  );

  // 8-10: HTML/CSS/JS per-slug code inputs
  const [codeInputs, setCodeInputs] = useState<Record<string, string>>(CODE_SAMPLES);
  const [codeMode, setCodeMode] = useState<'format' | 'minify'>('format');

  // 11 & 16: Markdown Editor / Markdown to HTML
  const [mdInput, setMdInput] = useState(SAMPLE_MARKDOWN);
  const [mdPreviewMode, setMdPreviewMode] = useState<'code' | 'preview'>('code');

  // 12: XML
  const [xmlInput, setXmlInput] = useState(SAMPLE_XML);
  const [xmlMode, setXmlMode] = useState<'format' | 'minify'>('format');
  const [xmlIndent, setXmlIndent] = useState(2);

  // 13: YAML
  const [yamlInput, setYamlInput] = useState(SAMPLE_YAML);
  const [yamlOutputMode, setYamlOutputMode] = useState<'yaml' | 'json'>('yaml');
  const [yamlIndent, setYamlIndent] = useState(2);

  // 14: SQL
  const [sqlInput, setSqlInput] = useState(SAMPLE_SQL);
  const [sqlMode, setSqlMode] = useState<'format' | 'minify'>('format');
  const [sqlUpper, setSqlUpper] = useState(true);

  // 15: Cron
  const [cronExpr, setCronExpr] = useState('*/15 * * * *');

  // 17: CSV to JSON
  const [csvInput, setCsvInput] = useState(SAMPLE_CSV);
  const [csvDelimiter, setCsvDelimiter] = useState(',');
  const [csvHasHeader, setCsvHasHeader] = useState(true);

  // 18: Text Diff
  const [diffLeft, setDiffLeft] = useState('line 1: XELVIRO Studio\nline 2: 35 tools\nline 3: 8 languages');
  const [diffRight, setDiffRight] = useState('line 1: XELVIRO Studio\nline 2: 50 tools\nline 3: 13 languages\nline 4: PWA Ready');

  // 19: URL Encoder / Decoder
  const [urlAction, setUrlAction] = useState<'encode' | 'decode'>('encode');
  const [urlMode, setUrlMode] = useState<'component' | 'full'>('component');
  const [urlInput, setUrlInput] = useState('https://xelviro.example/en/tools?q=json formatter&lang=hy');

  // 20: Hash Generator
  const [hashInput, setHashInput] = useState('XELVIRO');
  const [hashAlgo, setHashAlgo] = useState<'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512'>('SHA-256');
  const [hashUpper, setHashUpper] = useState(false);
  const [hashDigest, setHashDigest] = useState('');

  useEffect(() => {
    if (slug !== 'hash-generator') return;
    let active = true;
    void computeWebCryptoHash(hashInput, hashAlgo, hashUpper)
      .then((hex) => {
        if (active) setHashDigest(hex);
      })
      .catch(() => {
        if (active) setHashDigest('');
      });
    return () => {
      active = false;
    };
  }, [slug, hashInput, hashAlgo, hashUpper]);

  const jsonFormatted = useMemo(
    () =>
      processJson(jsonInput, {
        indent,
        sortKeys,
        minify: slug === 'json-minifier',
      }),
    [jsonInput, indent, sortKeys, slug]
  );

  if (slug === 'json-formatter' || slug === 'json-validator' || slug === 'json-minifier') {
    const rawBytes = new TextEncoder().encode(jsonInput).length;
    const outBytes = jsonFormatted.stats?.bytes ?? 0;
    const savedPct = rawBytes > 0 && jsonFormatted.ok ? Math.round(((rawBytes - outBytes) / rawBytes) * 100) : 0;

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {slug === 'json-formatter' ? (
              <>
                <select
                  aria-label={dict.toolActions.format}
                  value={indent}
                  onChange={(e) => setIndent(Number(e.target.value))}
                  className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-primary)]"
                >
                  <option value={2}>{dict.workbench.spaces2}</option>
                  <option value={4}>{dict.workbench.spaces4}</option>
                </select>
                <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={sortKeys}
                    onChange={(e) => setSortKeys(e.target.checked)}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>{dict.workbench.sortKeys}</span>
                </label>
              </>
            ) : null}

            <button
              type="button"
              onClick={() => setJsonInput(SAMPLE_JSON)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setJsonInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`text-xs font-mono font-semibold ${
                jsonFormatted.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {jsonFormatted.ok ? `✓ ${dict.toolActions.valid}` : `✕ ${dict.toolActions.invalid}`}
            </span>
            <CopyButton
              value={jsonFormatted.ok ? jsonFormatted.output : ''}
              label={dict.toolActions.copy}
              copiedLabel={dict.toolActions.copied}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
              <span>{dict.toolActions.inputLabel}</span>
              <span className="font-mono tabular-nums ltr-isolate">
                {rawBytes} {dict.toolActions.bytes}
              </span>
            </div>
            <textarea
              dir="ltr"
              value={jsonInput}
              onChange={(e) => setJsonInput(e.target.value)}
              rows={14}
              spellCheck={false}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none text-start"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
              <span>{dict.toolActions.outputLabel}</span>
              {jsonFormatted.ok && jsonFormatted.stats ? (
                <span className="font-mono tabular-nums ltr-isolate">
                  {dict.workbench.keysLabel}: {jsonFormatted.stats.keys} · {dict.workbench.depthLabel}: {jsonFormatted.stats.depth} · {outBytes} {dict.toolActions.bytes}
                  {slug === 'json-minifier' ? ` (${savedPct >= 0 ? `-${savedPct}%` : `+${Math.abs(savedPct)}%`})` : ''}
                </span>
              ) : null}
            </div>
            {jsonFormatted.ok ? (
              <CodeHighlightSurface
                code={jsonFormatted.output}
                language="json"
                className="h-[314px]"
              />
            ) : (
              <div className="h-[314px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 font-mono text-xs text-rose-700 dark:text-rose-300 space-y-2">
                <div className="font-semibold">{dict.toolActions.errorInvalidInput}</div>
                <div dir="ltr" className="text-left break-words">{jsonFormatted.error}</div>
                {jsonFormatted.line ? (
                  <div>
                    {dict.workbench.lineColLabel
                      .replace('{line}', String(jsonFormatted.line))
                      .replace('{col}', String(jsonFormatted.column ?? 1))}
                  </div>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'base64-encoder-decoder') {
    const result =
      b64Mode === 'encode'
        ? { ok: true, output: encodeBase64Utf8(b64Input, b64UrlSafe), error: undefined }
        : decodeBase64Utf8(b64Input);

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setB64Mode('encode')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  b64Mode === 'encode' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.encode}
              </button>
              <button
                type="button"
                onClick={() => setB64Mode('decode')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  b64Mode === 'decode' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.decode}
              </button>
            </div>
            {b64Mode === 'encode' ? (
              <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={b64UrlSafe}
                  onChange={(e) => setB64UrlSafe(e.target.checked)}
                  className="accent-[var(--accent-primary)]"
                />
                <span>{dict.workbench.urlSafe}</span>
              </label>
            ) : null}
            <button
              type="button"
              onClick={() => setB64Input('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <CopyButton
            value={result.ok ? result.output : ''}
            label={dict.toolActions.copy}
            copiedLabel={dict.toolActions.copied}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">{dict.toolActions.inputLabel}</span>
            <textarea
              dir="auto"
              value={b64Input}
              onChange={(e) => setB64Input(e.target.value)}
              rows={10}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">{dict.toolActions.outputLabel}</span>
            <textarea
              dir="ltr"
              readOnly
              value={result.ok ? result.output : `${dict.workbench.decodeFailed}${result.error ? `: ${result.error}` : ''}`}
              rows={10}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-[var(--text-primary)] text-left"
            />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'jwt-decoder') {
    const decoded = decodeJwtToken(jwtInput);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setJwtInput(SAMPLE_JWT)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setJwtInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          {decoded.ok ? (
            <span className="text-xs font-mono text-emerald-600 dark:text-emerald-400">
              ✓ {dict.toolActions.valid}
              {decoded.isExpired === true
                ? ` · ${dict.workbench.jwtExpired}`
                : decoded.isExpired === false
                  ? ` · ${dict.workbench.jwtActive}`
                  : ''}
            </span>
          ) : (
            <span className="text-xs font-mono text-rose-600 dark:text-rose-400">
              ✕ {dict.toolActions.invalid}
            </span>
          )}
        </div>

        <textarea
          dir="ltr"
          value={jwtInput}
          onChange={(e) => setJwtInput(e.target.value)}
          placeholder={dict.workbench.jwtPlaceholder}
          rows={4}
          spellCheck={false}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs break-all text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none text-left"
        />

        {decoded.ok ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                <span>{dict.workbench.jwtHeader}</span>
                <CopyButton
                  value={JSON.stringify(decoded.header, null, 2)}
                  label={dict.toolActions.copy}
                  copiedLabel={dict.toolActions.copied}
                />
              </div>
              <CodeHighlightSurface code={JSON.stringify(decoded.header, null, 2)} language="json" />
            </div>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
                <span>{dict.workbench.jwtPayload}</span>
                <CopyButton
                  value={JSON.stringify(decoded.payload, null, 2)}
                  label={dict.toolActions.copy}
                  copiedLabel={dict.toolActions.copied}
                />
              </div>
              <CodeHighlightSurface code={JSON.stringify(decoded.payload, null, 2)} language="json" />
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  if (slug === 'uuid-generator') {
    const regenerate = (ver = uuidVersion, count = uuidCount, upper = uuidUpper) => {
      const fn = ver === 'v7' ? generateUuidV7 : generateUuidV4;
      setUuids(Array.from({ length: count }, () => (upper ? fn().toUpperCase() : fn())));
    };

    const displayedUuids = uuids.map((id) => (uuidUpper ? id.toUpperCase() : id.toLowerCase()));

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={dict.workbench.uuidVersion}
              value={uuidVersion}
              onChange={(e) => {
                const v = e.target.value as 'v4' | 'v7';
                setUuidVersion(v);
                regenerate(v, uuidCount, uuidUpper);
              }}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium"
            >
              <option value="v4">UUID v4</option>
              <option value="v7">UUID v7</option>
            </select>
            <input
              aria-label={dict.workbench.quantity}
              type="number"
              min={1}
              max={50}
              value={uuidCount}
              onChange={(e) => {
                const n = Math.min(50, Math.max(1, Number(e.target.value) || 1));
                setUuidCount(n);
                regenerate(uuidVersion, n, uuidUpper);
              }}
              className="h-9 w-20 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs tabular-nums"
            />
            <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={uuidUpper}
                onChange={(e) => setUuidUpper(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.workbench.uppercaseHex}</span>
            </label>
            <button
              type="button"
              onClick={() => regenerate()}
              className="h-9 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white hover:bg-[var(--accent-primary-hover)]"
            >
              {dict.toolActions.generate}
            </button>
          </div>
          <CopyButton
            value={displayedUuids.join('\n')}
            label={dict.toolActions.copy}
            copiedLabel={dict.toolActions.copied}
          />
        </div>
        <pre dir="ltr" className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 font-mono text-xs leading-loose select-all text-left overflow-x-auto">
          {displayedUuids.join('\n')}
        </pre>
      </div>
    );
  }

  if (slug === 'regex-tester') {
    const res = testRegex(regexPattern, regexFlags, regexTarget);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <div className="sm:col-span-9">
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.pattern}</label>
            <input
              dir="ltr"
              type="text"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] text-left"
            />
          </div>
          <div className="sm:col-span-3">
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.flags}</label>
            <input
              dir="ltr"
              type="text"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-[var(--text-primary)] text-left"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.testTarget}</label>
          <textarea
            dir="auto"
            value={regexTarget}
            onChange={(e) => setRegexTarget(e.target.value)}
            rows={5}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-[var(--text-primary)]"
          />
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-2">
          <div className="text-xs font-mono font-semibold text-[var(--text-secondary)]">
            {res.ok
              ? dict.workbench.matchesCount.replace('{count}', String(res.matches.length))
              : res.error}
          </div>
          {res.matches.length > 0 ? (
            <div className="divide-y divide-[var(--border-hairline)]">
              {res.matches.map((m, idx) => (
                <div key={`${m.index}-${idx}`} className="py-2 flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span dir="ltr" className="text-[var(--accent-primary)] font-semibold">{m.match}</span>
                  <span dir="ltr" className="text-[var(--text-muted)] tabular-nums">
                    @{m.index}
                    {m.groups.length > 0
                      ? ` · ${m.groups
                          .map((g, gi) => `${dict.workbench.groupLabel.replace('{index}', String(gi + 1))}: ${g}`)
                          .join(' · ')}`
                      : ''}
                  </span>
                </div>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    );
  }

  if (slug === 'markdown-editor' || slug === 'markdown-to-html') {
    const renderedHtml = parseMarkdownToHtml(mdInput);
    const downloadFile = (content: string, filename: string, mime: string) => {
      const blob = new Blob([content], { type: mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {slug === 'markdown-to-html' ? (
              <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
                <button
                  type="button"
                  onClick={() => setMdPreviewMode('code')}
                  className={`h-8 px-3 text-xs font-medium rounded-md ${
                    mdPreviewMode === 'code' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  HTML
                </button>
                <button
                  type="button"
                  onClick={() => setMdPreviewMode('preview')}
                  className={`h-8 px-3 text-xs font-medium rounded-md ${
                    mdPreviewMode === 'preview' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {dict.workbench.markdownPreviewLabel}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { label: 'H2', snippet: '\n## Section Heading\n' },
                  { label: 'Bold', snippet: ' **bold** ' },
                  { label: 'Code', snippet: '\n```ts\nconst ok = true;\n```\n' },
                  { label: 'Link', snippet: ' [XELVIRO](https://xelviro.example) ' },
                ].map((btn) => (
                  <button
                    key={btn.label}
                    type="button"
                    onClick={() => setMdInput((prev) => `${prev}${btn.snippet}`)}
                    className="h-8 rounded-md border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    {btn.label}
                  </button>
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setMdInput(SAMPLE_MARKDOWN)}
              className="h-8 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setMdInput('')}
              className="h-8 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <CopyButton
              value={renderedHtml}
              label={`${dict.toolActions.copy} HTML`}
              copiedLabel={dict.toolActions.copied}
            />
            <button
              type="button"
              onClick={() =>
                downloadFile(
                  slug === 'markdown-editor' ? mdInput : renderedHtml,
                  slug === 'markdown-editor' ? 'document.md' : 'document.html',
                  slug === 'markdown-editor' ? 'text/markdown;charset=utf-8' : 'text/html;charset=utf-8'
                )
              }
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{dict.toolActions.download}</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.markdownSourceLabel}</span>
            <textarea
              dir="auto"
              value={mdInput}
              onChange={(e) => setMdInput(e.target.value)}
              rows={14}
              spellCheck={false}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs leading-relaxed text-[var(--text-primary)]"
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">
              {slug === 'markdown-to-html' && mdPreviewMode === 'code'
                ? dict.toolActions.outputLabel
                : dict.workbench.markdownPreviewLabel}
            </span>
            {slug === 'markdown-to-html' && mdPreviewMode === 'code' ? (
              <CodeHighlightSurface code={renderedHtml} language="html" className="h-[314px]" />
            ) : (
              <div
                className="h-[314px] overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 prose prose-sm dark:prose-invert max-w-none"
                dangerouslySetInnerHTML={{ __html: renderedHtml }}
              />
            )}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'xml-formatter') {
    const res = formatXmlCode(xmlInput, xmlMode, xmlIndent);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setXmlMode('format')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  xmlMode === 'format' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.format}
              </button>
              <button
                type="button"
                onClick={() => setXmlMode('minify')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  xmlMode === 'minify' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.minify}
              </button>
            </div>
            <select
              value={xmlIndent}
              onChange={(e) => setXmlIndent(Number(e.target.value))}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium"
            >
              <option value={2}>{dict.workbench.spaces2}</option>
              <option value={4}>{dict.workbench.spaces4}</option>
            </select>
            <button
              type="button"
              onClick={() => setXmlInput(SAMPLE_XML)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setXmlInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs font-mono font-semibold ${res.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {res.ok ? `✓ ${dict.toolActions.valid}` : `✕ ${dict.toolActions.invalid}`}
            </span>
            <CopyButton value={res.ok ? res.output : ''} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            dir="ltr"
            value={xmlInput}
            onChange={(e) => setXmlInput(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
          {res.ok ? (
            <CodeHighlightSurface code={res.output} language="xml" className="h-[274px]" />
          ) : (
            <div className="h-[274px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 font-mono text-xs text-rose-700 dark:text-rose-300">
              {res.error}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'yaml-formatter') {
    const res = yamlOutputMode === 'json' ? yamlToJson(yamlInput, yamlIndent) : formatYamlCode(yamlInput, yamlIndent);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setYamlOutputMode('yaml')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  yamlOutputMode === 'yaml' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                YAML
              </button>
              <button
                type="button"
                onClick={() => setYamlOutputMode('json')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  yamlOutputMode === 'json' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                JSON
              </button>
            </div>
            <select
              value={yamlIndent}
              onChange={(e) => setYamlIndent(Number(e.target.value))}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium"
            >
              <option value={2}>{dict.workbench.spaces2}</option>
              <option value={4}>{dict.workbench.spaces4}</option>
            </select>
            <button
              type="button"
              onClick={() => setYamlInput(SAMPLE_YAML)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setYamlInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <div className="flex items-center gap-3">
            <span className={`text-xs font-mono font-semibold ${res.ok ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              {res.ok ? `✓ ${dict.toolActions.valid}` : `✕ ${dict.toolActions.invalid}`}
            </span>
            <CopyButton value={res.ok ? res.output : ''} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            dir="ltr"
            value={yamlInput}
            onChange={(e) => setYamlInput(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
          {res.ok ? (
            <CodeHighlightSurface code={res.output} language={yamlOutputMode === 'json' ? 'json' : 'yaml'} className="h-[274px]" />
          ) : (
            <div className="h-[274px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 font-mono text-xs text-rose-700 dark:text-rose-300">
              {res.error}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'sql-formatter') {
    const outSql = formatSqlCode(sqlInput, sqlMode, sqlUpper);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setSqlMode('format')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  sqlMode === 'format' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.format}
              </button>
              <button
                type="button"
                onClick={() => setSqlMode('minify')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  sqlMode === 'minify' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.minify}
              </button>
            </div>
            <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={sqlUpper}
                onChange={(e) => setSqlUpper(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>UPPERCASE SQL</span>
            </label>
            <button
              type="button"
              onClick={() => setSqlInput(SAMPLE_SQL)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setSqlInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <CopyButton value={outSql} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            dir="ltr"
            value={sqlInput}
            onChange={(e) => setSqlInput(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
          <CodeHighlightSurface code={outSql} language="sql" className="h-[274px]" />
        </div>
      </div>
    );
  }

  if (slug === 'cron-generator') {
    const parts = cronExpr.trim().split(/\s+/);
    const fieldValues = [parts[0] ?? '*', parts[1] ?? '*', parts[2] ?? '*', parts[3] ?? '*', parts[4] ?? '*'];
    const fieldLabels = [
      dict.workbench.cronMinute,
      dict.workbench.cronHour,
      dict.workbench.cronDayMonth,
      dict.workbench.cronMonth,
      dict.workbench.cronDayWeek,
    ];
    const updateCronField = (index: number, nextVal: string) => {
      const next = [...fieldValues];
      next[index] = nextVal.trim() || '*';
      setCronExpr(next.join(' '));
    };
    const cronRes = describeAndComputeCron(cronExpr, 5);
    const presets = [
      { label: '* * * * * (1m)', expr: '* * * * *' },
      { label: '*/15 * * * * (15m)', expr: '*/15 * * * *' },
      { label: '0 * * * * (1h)', expr: '0 * * * *' },
      { label: '0 9 * * * (09:00)', expr: '0 9 * * *' },
      { label: '0 9 * * 1-5 (Mon-Fri)', expr: '0 9 * * 1-5' },
    ];

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs text-[var(--text-muted)]">{dict.workbench.cronPresetsLabel}:</span>
          {presets.map((p) => (
            <button
              key={p.expr}
              type="button"
              onClick={() => setCronExpr(p.expr)}
              className="h-8 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 font-mono text-xs text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <input
            dir="ltr"
            type="text"
            value={cronExpr}
            onChange={(e) => setCronExpr(e.target.value)}
            className="h-11 flex-1 min-w-[220px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 font-mono text-base font-bold text-left"
          />
          <CopyButton value={cronExpr} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {fieldLabels.map((lbl, idx) => (
            <div key={lbl}>
              <label className="block text-xs text-[var(--text-muted)] mb-1 truncate">{lbl}</label>
              <input
                dir="ltr"
                type="text"
                value={fieldValues[idx] ?? '*'}
                onChange={(e) => updateCronField(idx, e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm text-center"
              />
            </div>
          ))}
        </div>

        {cronRes.ok ? (
          <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
            <div dir="ltr" className="font-mono text-xs font-semibold text-emerald-600 dark:text-emerald-400">
              {cronRes.summary}
            </div>
            <div className="text-xs font-medium text-[var(--text-muted)]">{dict.workbench.cronNextRunsLabel}</div>
            <div className="divide-y divide-[var(--border-hairline)]">
              {cronRes.nextRuns.map((ts) => (
                <div key={ts} dir="ltr" className="py-1.5 font-mono text-xs tabular-nums text-[var(--text-primary)]">
                  {ts}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 font-mono text-xs text-rose-700 dark:text-rose-300">
            {cronRes.error}
          </div>
        )}
      </div>
    );
  }

  if (slug === 'csv-to-json') {
    const csvRes = convertCsvToJson(csvInput, { delimiter: csvDelimiter, hasHeader: csvHasHeader });
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-[var(--text-muted)]">{dict.workbench.delimiterLabel}</label>
            <select
              value={csvDelimiter}
              onChange={(e) => setCsvDelimiter(e.target.value)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
            <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={csvHasHeader}
                onChange={(e) => setCsvHasHeader(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.workbench.csvHeaderRow}</span>
            </label>
            <button
              type="button"
              onClick={() => setCsvInput(SAMPLE_CSV)}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setCsvInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <div className="flex items-center gap-3">
            {csvRes.ok ? (
              <span dir="ltr" className="font-mono text-xs tabular-nums text-[var(--text-muted)]">
                {csvRes.rows} × {csvRes.columns}
              </span>
            ) : null}
            <CopyButton value={csvRes.ok ? csvRes.output : ''} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            dir="ltr"
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
          {csvRes.ok ? (
            <CodeHighlightSurface code={csvRes.output} language="json" className="h-[274px]" />
          ) : (
            <div className="h-[274px] rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 font-mono text-xs text-rose-700 dark:text-rose-300">
              {csvRes.error}
            </div>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'text-diff-checker') {
    const diff = computeTextDiff(diffLeft, diffRight);
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.diffOriginalLabel}</span>
            <textarea
              dir="auto"
              value={diffLeft}
              onChange={(e) => setDiffLeft(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.diffModifiedLabel}</span>
            <textarea
              dir="auto"
              value={diffRight}
              onChange={(e) => setDiffRight(e.target.value)}
              rows={8}
              spellCheck={false}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-4 font-mono text-xs tabular-nums">
          <span className="text-emerald-600 dark:text-emerald-400">
            +{diff.added} {dict.workbench.diffAddedLabel}
          </span>
          <span className="text-rose-600 dark:text-rose-400">
            -{diff.removed} {dict.workbench.diffRemovedLabel}
          </span>
          <span className="text-[var(--text-muted)]">
            {diff.unchanged} {dict.workbench.diffUnchangedLabel}
          </span>
        </div>

        <div dir="ltr" className="overflow-auto rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-xs">
          {diff.lines.map((line, i) => (
            <div
              key={i}
              className={`flex gap-3 px-3 py-1 border-b border-[var(--border-hairline)] last:border-b-0 ${
                line.type === 'added'
                  ? 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                  : line.type === 'removed'
                    ? 'bg-rose-500/10 text-rose-700 dark:text-rose-300'
                    : 'text-[var(--text-secondary)]'
              }`}
            >
              <span className="w-8 text-end text-[var(--text-muted)] tabular-nums shrink-0">
                {line.leftLine ?? ''}
              </span>
              <span className="w-8 text-end text-[var(--text-muted)] tabular-nums shrink-0">
                {line.rightLine ?? ''}
              </span>
              <span className="w-3 font-bold shrink-0">
                {line.type === 'added' ? '+' : line.type === 'removed' ? '-' : ' '}
              </span>
              <span className="whitespace-pre-wrap break-all">{line.text}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'url-encoder-decoder') {
    const res = processUrlEncoding(urlInput, urlAction, urlMode);
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setUrlAction('encode')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  urlAction === 'encode' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.encode}
              </button>
              <button
                type="button"
                onClick={() => setUrlAction('decode')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  urlAction === 'decode' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.decode}
              </button>
            </div>
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setUrlMode('component')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  urlMode === 'component' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.workbench.urlComponentMode}
              </button>
              <button
                type="button"
                onClick={() => setUrlMode('full')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  urlMode === 'full' ? 'bg-[var(--accent-primary)] text-white' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.workbench.urlFullUriMode}
              </button>
            </div>
            <button
              type="button"
              onClick={() => setUrlInput('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <CopyButton value={res.ok ? res.output : ''} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <textarea
            dir="ltr"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            rows={7}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
          <textarea
            dir="ltr"
            readOnly
            value={res.ok ? res.output : res.error ?? ''}
            rows={7}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-left"
          />
        </div>

        {res.ok && res.params.length > 0 ? (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] divide-y divide-[var(--border-hairline)]">
            {res.params.map((p, idx) => (
              <div key={`${p.key}-${idx}`} dir="ltr" className="flex items-center justify-between gap-4 px-4 py-2 font-mono text-xs">
                <span className="font-semibold text-[var(--accent-primary)]">{p.key}</span>
                <span className="text-[var(--text-primary)] break-all">{p.value}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (slug === 'hash-generator') {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label className="text-xs text-[var(--text-muted)]">{dict.workbench.hashAlgorithmLabel}</label>
            <select
              value={hashAlgo}
              onChange={(e) => setHashAlgo(e.target.value as 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs font-medium"
            >
              <option value="SHA-256">SHA-256</option>
              <option value="SHA-512">SHA-512</option>
              <option value="SHA-384">SHA-384</option>
              <option value="SHA-1">SHA-1</option>
            </select>
            <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
              <input
                type="checkbox"
                checked={hashUpper}
                onChange={(e) => setHashUpper(e.target.checked)}
                className="accent-[var(--accent-primary)]"
              />
              <span>{dict.workbench.uppercaseHex}</span>
            </label>
          </div>
          <CopyButton value={hashDigest} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>

        <textarea
          dir="auto"
          value={hashInput}
          onChange={(e) => setHashInput(e.target.value)}
          rows={6}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-[var(--text-primary)]"
        />

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-1.5">
          <div className="text-xs text-[var(--text-muted)]">
            {dict.workbench.hashDigestLabel} ({hashAlgo})
          </div>
          <code dir="ltr" className="block font-mono text-xs sm:text-sm font-semibold break-all select-all text-[var(--accent-primary)]">
            {hashDigest}
          </code>
        </div>
      </div>
    );
  }

  // HTML / CSS / JS Formatters
  const activeInput = codeInputs[slug] ?? '';
  const output =
    slug === 'html-formatter'
      ? formatHtmlCode(activeInput)
      : slug === 'css-formatter'
        ? formatCssCode(activeInput, codeMode)
        : formatJsCode(activeInput, codeMode);
  const highlightLang = slug === 'html-formatter' ? 'html' : slug === 'css-formatter' ? 'css' : 'js';

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {slug !== 'html-formatter' ? (
            <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-0.5">
              <button
                type="button"
                onClick={() => setCodeMode('format')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  codeMode === 'format' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.format}
              </button>
              <button
                type="button"
                onClick={() => setCodeMode('minify')}
                className={`h-8 px-3 text-xs font-medium rounded-md ${
                  codeMode === 'minify' ? 'bg-[var(--text-primary)] text-[var(--bg-canvas)]' : 'text-[var(--text-secondary)]'
                }`}
              >
                {dict.toolActions.minify}
              </button>
            </div>
          ) : null}
          <button
            type="button"
            onClick={() => setCodeInputs((prev) => ({ ...prev, [slug]: CODE_SAMPLES[slug] ?? '' }))}
            className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {dict.toolActions.sample}
          </button>
          <button
            type="button"
            onClick={() => setCodeInputs((prev) => ({ ...prev, [slug]: '' }))}
            className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {dict.toolActions.clear}
          </button>
        </div>
        <CopyButton value={output} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <textarea
          dir="ltr"
          value={activeInput}
          onChange={(e) => setCodeInputs((prev) => ({ ...prev, [slug]: e.target.value }))}
          rows={12}
          spellCheck={false}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 font-mono text-xs text-[var(--text-primary)] text-left"
        />
        <CodeHighlightSurface code={output} language={highlightLang} className="h-[274px]" />
      </div>
    </div>
  );
}
