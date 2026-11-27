export interface JsonFormatResult {
  ok: boolean;
  output: string;
  error?: string;
  line?: number;
  column?: number;
  stats?: {
    bytes: number;
    keys: number;
    depth: number;
  };
}

function countKeysAndDepth(val: unknown, depth = 0): { keys: number; depth: number } {
  if (Array.isArray(val)) {
    let keys = 0;
    let maxDepth = depth + 1;
    for (const item of val) {
      const sub = countKeysAndDepth(item, depth + 1);
      keys += sub.keys;
      maxDepth = Math.max(maxDepth, sub.depth);
    }
    return { keys, depth: maxDepth };
  }
  if (val && typeof val === 'object') {
    const entries = Object.entries(val as Record<string, unknown>);
    let keys = entries.length;
    let maxDepth = depth + 1;
    for (const [, v] of entries) {
      const sub = countKeysAndDepth(v, depth + 1);
      keys += sub.keys;
      maxDepth = Math.max(maxDepth, sub.depth);
    }
    return { keys, depth: maxDepth };
  }
  return { keys: 0, depth };
}

function sortJsonKeys(val: unknown): unknown {
  if (Array.isArray(val)) return val.map(sortJsonKeys);
  if (val && typeof val === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(val as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonKeys((val as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return val;
}

function extractLineCol(input: string, message: string): { line?: number; column?: number } {
  const posMatch = message.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Number(posMatch[1]);
    const slice = input.slice(0, pos);
    const lines = slice.split('\n');
    return {
      line: lines.length,
      column: (lines[lines.length - 1]?.length ?? 0) + 1,
    };
  }
  const lcMatch = message.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lcMatch) {
    return { line: Number(lcMatch[1]), column: Number(lcMatch[2]) };
  }
  return {};
}

export function processJson(
  input: string,
  options: { indent?: number; sortKeys?: boolean; minify?: boolean } = {}
): JsonFormatResult {
  if (!input.trim()) {
    return { ok: false, output: '', error: 'Input is empty.' };
  }
  try {
    const parsed = JSON.parse(input);
    const normalized = options.sortKeys ? sortJsonKeys(parsed) : parsed;
    const output = options.minify
      ? JSON.stringify(normalized)
      : JSON.stringify(normalized, null, options.indent ?? 2);
    const meta = countKeysAndDepth(parsed);
    const bytes = new TextEncoder().encode(output).length;
    return {
      ok: true,
      output,
      stats: {
        bytes,
        keys: meta.keys,
        depth: meta.depth,
      },
    };
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Invalid JSON syntax.';
    const loc = extractLineCol(input, msg);
    return {
      ok: false,
      output: '',
      error: msg,
      ...loc,
    };
  }
}

export function encodeBase64Utf8(input: string, urlSafe = false): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]!);
  }
  const base64 = btoa(binary);
  if (!urlSafe) return base64;
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBase64Utf8(input: string): { ok: boolean; output: string; error?: string } {
  try {
    let clean = input.trim().replace(/-/g, '+').replace(/_/g, '/');
    while (clean.length % 4 !== 0) {
      clean += '=';
    }
    const binary = atob(clean);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const output = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    return { ok: true, output };
  } catch {
    return { ok: false, output: '', error: 'Invalid Base64 or malformed UTF-8 sequence.' };
  }
}

export interface JwtDecoded {
  ok: boolean;
  header?: Record<string, unknown>;
  payload?: Record<string, unknown>;
  signature?: string;
  isExpired?: boolean;
  expiresAt?: string;
  issuedAt?: string;
  error?: string;
}

export function decodeJwtToken(token: string): JwtDecoded {
  const trimmed = token.trim();
  const parts = trimmed.split('.');
  if (parts.length !== 3) {
    return { ok: false, error: 'JWT must have 3 dot-separated segments (header.payload.signature).' };
  }
  const headerDec = decodeBase64Utf8(parts[0]!);
  const payloadDec = decodeBase64Utf8(parts[1]!);
  if (!headerDec.ok || !payloadDec.ok) {
    return { ok: false, error: 'Unable to Base64URL-decode JWT segments.' };
  }
  try {
    const header = JSON.parse(headerDec.output) as Record<string, unknown>;
    const payload = JSON.parse(payloadDec.output) as Record<string, unknown>;
    const exp = typeof payload.exp === 'number' ? payload.exp : undefined;
    const iat = typeof payload.iat === 'number' ? payload.iat : undefined;
    return {
      ok: true,
      header,
      payload,
      signature: parts[2],
      isExpired: exp !== undefined ? exp * 1000 < Date.now() : undefined,
      expiresAt: exp !== undefined ? new Date(exp * 1000).toISOString() : undefined,
      issuedAt: iat !== undefined ? new Date(iat * 1000).toISOString() : undefined,
    };
  } catch {
    return { ok: false, error: 'JWT segments do not contain valid JSON objects.' };
  }
}

function getRandomBytes(len: number): Uint8Array {
  const arr = new Uint8Array(len);
  globalThis.crypto.getRandomValues(arr);
  return arr;
}

export function generateUuidV4(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  const b = getRandomBytes(16);
  b[6] = (b[6]! & 0x0f) | 0x40;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateUuidV7(): string {
  const b = getRandomBytes(16);
  const ts = Date.now();
  b[0] = Math.floor(ts / 0x10000000000) & 0xff;
  b[1] = Math.floor(ts / 0x100000000) & 0xff;
  b[2] = Math.floor(ts / 0x1000000) & 0xff;
  b[3] = Math.floor(ts / 0x10000) & 0xff;
  b[4] = Math.floor(ts / 0x100) & 0xff;
  b[5] = ts & 0xff;
  b[6] = (b[6]! & 0x0f) | 0x70;
  b[8] = (b[8]! & 0x3f) | 0x80;
  const hex = Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export interface RegexMatchItem {
  match: string;
  index: number;
  groups: string[];
}

export function testRegex(
  pattern: string,
  flags: string,
  target: string
): { ok: boolean; matches: RegexMatchItem[]; error?: string } {
  if (!pattern) return { ok: true, matches: [] };
  try {
    const safeFlags = flags.includes('g') ? flags : `${flags}g`;
    const re = new RegExp(pattern, safeFlags);
    const matches: RegexMatchItem[] = [];
    let m: RegExpExecArray | null;
    let guard = 0;
    while ((m = re.exec(target)) !== null && guard < 500) {
      guard += 1;
      matches.push({
        match: m[0],
        index: m.index,
        groups: m.slice(1),
      });
      if (m[0].length === 0) {
        re.lastIndex += 1;
      }
    }
    return { ok: true, matches };
  } catch (err: unknown) {
    return {
      ok: false,
      matches: [],
      error: err instanceof Error ? err.message : 'Invalid regular expression.',
    };
  }
}

export function formatHtmlCode(html: string, indentSize = 2): string {
  const voidTags = new Set([
    'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input', 'link', 'meta', 'param', 'source', 'track', 'wbr',
  ]);
  const tokens = html
    .replace(/>\s+</g, '><')
    .trim()
    .split(/(<[^>]+>)/g)
    .filter((t) => t.trim().length > 0);

  let depth = 0;
  const lines: string[] = [];
  const pad = (n: number) => ' '.repeat(Math.max(0, n) * indentSize);

  for (const token of tokens) {
    if (token.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${pad(depth)}${token.trim()}`);
    } else if (token.startsWith('<')) {
      const tagMatch = token.match(/^<([a-zA-Z0-9-]+)/);
      const tagName = tagMatch ? tagMatch[1]!.toLowerCase() : '';
      const selfClosing = token.endsWith('/>') || token.startsWith('<!') || token.startsWith('<?') || voidTags.has(tagName);
      lines.push(`${pad(depth)}${token.trim()}`);
      if (!selfClosing) depth += 1;
    } else {
      lines.push(`${pad(depth)}${token.trim()}`);
    }
  }
  return lines.join('\n');
}

export function formatCssCode(css: string, mode: 'format' | 'minify' = 'format', indentSize = 2): string {
  if (mode === 'minify') {
    return css
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}:;,])\s*/g, '$1')
      .replace(/;}/g, '}')
      .trim();
  }
  const clean = css
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s+/g, ' ')
    .replace(/\s*{\s*/g, ' {\n')
    .replace(/;\s*/g, ';\n')
    .replace(/\s*}\s*/g, '\n}\n')
    .trim();

  let depth = 0;
  const pad = (n: number) => ' '.repeat(Math.max(0, n) * indentSize);
  const out: string[] = [];
  for (const rawLine of clean.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('}')) depth = Math.max(0, depth - 1);
    out.push(`${pad(depth)}${line}`);
    if (line.endsWith('{')) depth += 1;
  }
  return out.join('\n').replace(/\}\n([^\n}])/g, '}\n\n$1');
}

export function formatJsCode(code: string, mode: 'format' | 'minify' = 'format', indentSize = 2): string {
  if (mode === 'minify') {
    return code
      .replace(/\/\/.*$/gm, '')
      .replace(/\/\*[\s\S]*?\*\//g, '')
      .replace(/\s+/g, ' ')
      .replace(/\s*([{}();,:])\s*/g, '$1')
      .trim();
  }
  const normalized = code
    .replace(/\r\n/g, '\n')
    .replace(/\{\s*/g, ' {\n')
    .replace(/\s*\}/g, '\n}\n')
    .replace(/;\s*(?=[^\n])/g, ';\n');

  let depth = 0;
  const pad = (n: number) => ' '.repeat(Math.max(0, n) * indentSize);
  const out: string[] = [];
  for (const rawLine of normalized.split('\n')) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith('}')) depth = Math.max(0, depth - 1);
    out.push(`${pad(depth)}${line}`);
    if (line.endsWith('{')) depth += 1;
  }
  return out.join('\n');
}

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSafeMarkdownUrl(url: string): boolean {
  const clean = url.trim().replace(/[\u0000-\u001F\s]+/g, '').toLowerCase();
  if (!clean) return false;
  if (clean.startsWith('javascript:') || clean.startsWith('vbscript:')) return false;
  if (clean.startsWith('data:')) {
    return /^data:image\/(?:png|jpeg|webp|gif);base64,/i.test(clean);
  }
  return true;
}

function renderInlineMarkdown(escapedText: string): string {
  const codeTokens: string[] = [];
  let text = escapedText.replace(/`([^`]+)`/g, (_m, code: string) => {
    const idx = codeTokens.length;
    codeTokens.push(`<code>${code}</code>`);
    return `\u0000CODE${idx}\u0000`;
  });

  text = text.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_m, label: string, rawUrl: string) => {
    const decodedUrl = rawUrl.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
    if (!isSafeMarkdownUrl(decodedUrl)) {
      return label;
    }
    return `<a href="${escapeHtml(decodedUrl)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  text = text
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/__([^_]+)__/g, '<strong>$1</strong>')
    .replace(/~~([^~]+)~~/g, '<del>$1</del>')
    .replace(/(^|[^*])\*([^*]+)\*(?!\*)/g, '$1<em>$2</em>')
    .replace(/(^|[^_])_([^_]+)_(?!_)/g, '$1<em>$2</em>');

  return text.replace(/\u0000CODE(\d+)\u0000/g, (_m, idx: string) => codeTokens[Number(idx)] ?? '');
}

export function parseMarkdownToHtml(markdown: string): string {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const codeBlocks: string[] = [];
  const withCodePlaceholders = normalized.replace(
    /```([a-zA-Z0-9_-]*)\n([\s\S]*?)```/g,
    (_m, lang: string, body: string) => {
      const idx = codeBlocks.length;
      const cls = lang ? ` class="language-${escapeHtml(lang)}"` : '';
      codeBlocks.push(`<pre><code${cls}>${escapeHtml(body.replace(/\n$/, ''))}</code></pre>`);
      return `\n\u0000BLOCK${idx}\u0000\n`;
    }
  );

  const lines = withCodePlaceholders.split('\n');
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const raw = lines[i] ?? '';
    const trimmed = raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const blockMatch = trimmed.match(/^\u0000BLOCK(\d+)\u0000$/);
    if (blockMatch) {
      out.push(codeBlocks[Number(blockMatch[1])] ?? '');
      i += 1;
      continue;
    }

    const headingMatch = trimmed.match(/^(#{1,6})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1]!.length;
      out.push(`<h${level}>${renderInlineMarkdown(escapeHtml(headingMatch[2]!))}</h${level}>`);
      i += 1;
      continue;
    }

    if (/^(?:---|\*\*\*|___)$/.test(trimmed)) {
      out.push('<hr />');
      i += 1;
      continue;
    }

    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && (lines[i] ?? '').trim().startsWith('>')) {
        quoteLines.push((lines[i] ?? '').trim().replace(/^>\s?/, ''));
        i += 1;
      }
      out.push(`<blockquote><p>${renderInlineMarkdown(escapeHtml(quoteLines.join(' ')))}</p></blockquote>`);
      continue;
    }

    // Pipe Table detection
    if (
      trimmed.includes('|') &&
      i + 1 < lines.length &&
      /^\s*\|?(?:\s*:?-{3,}:?\s*\|)+\s*:?-{0,}:?\s*\|?\s*$/.test(lines[i + 1] ?? '')
    ) {
      const splitRow = (row: string) =>
        row
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => renderInlineMarkdown(escapeHtml(c.trim())));
      const headers = splitRow(trimmed);
      i += 2;
      const bodyRows: string[][] = [];
      while (i < lines.length && (lines[i] ?? '').includes('|') && (lines[i] ?? '').trim() !== '') {
        bodyRows.push(splitRow(lines[i]!));
        i += 1;
      }
      const thead = `<thead><tr>${headers.map((h) => `<th>${h}</th>`).join('')}</tr></thead>`;
      const tbody =
        bodyRows.length > 0
          ? `<tbody>${bodyRows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody>`
          : '';
      out.push(`<table>${thead}${tbody}</table>`);
      continue;
    }

    // Unordered List
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*+]\s+/.test(lines[i] ?? '')) {
        items.push((lines[i] ?? '').trim().replace(/^[-*+]\s+/, ''));
        i += 1;
      }
      out.push(`<ul>${items.map((it) => `<li>${renderInlineMarkdown(escapeHtml(it))}</li>`).join('')}</ul>`);
      continue;
    }

    // Ordered List
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? '')) {
        items.push((lines[i] ?? '').trim().replace(/^\d+\.\s+/, ''));
        i += 1;
      }
      out.push(`<ol>${items.map((it) => `<li>${renderInlineMarkdown(escapeHtml(it))}</li>`).join('')}</ol>`);
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = (lines[i] ?? '').trim();
      if (
        !cur ||
        /^\u0000BLOCK\d+\u0000$/.test(cur) ||
        /^(#{1,6})\s+/.test(cur) ||
        /^(?:---|\*\*\*|___)$/.test(cur) ||
        cur.startsWith('>') ||
        /^[-*+]\s+/.test(cur) ||
        /^\d+\.\s+/.test(cur)
      ) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    out.push(`<p>${renderInlineMarkdown(escapeHtml(paraLines.join(' ')))}</p>`);
  }

  return out.join('\n');
}

export function formatXmlCode(
  xml: string,
  mode: 'format' | 'minify' = 'format',
  indentSize = 2
): { ok: boolean; output: string; error?: string } {
  const trimmed = xml.trim();
  if (!trimmed) {
    return { ok: false, output: '', error: 'XML input is empty.' };
  }

  const tokenRe = /(<!\[CDATA\[[\s\S]*?\]\]>|<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<![A-Z][^>]*>|<\/?[a-zA-Z_:][a-zA-Z0-9._:-]*(?:\s+[^<>]*)?\/?>|[^<]+)/g;
  const tokens: string[] = [];
  let match: RegExpExecArray | null;
  let lastIdx = 0;

  while ((match = tokenRe.exec(trimmed)) !== null) {
    if (match.index > lastIdx) {
      return { ok: false, output: '', error: `Unexpected character near "${trimmed.slice(lastIdx, lastIdx + 16)}".` };
    }
    const tok = match[0];
    if (tok.trim().length > 0 || tok.startsWith('<![CDATA[')) {
      tokens.push(tok);
    }
    lastIdx = tokenRe.lastIndex;
  }

  if (lastIdx < trimmed.length) {
    return { ok: false, output: '', error: 'Malformed XML tag syntax.' };
  }

  const stack: string[] = [];
  for (const tok of tokens) {
    if (tok.startsWith('</')) {
      const tagMatch = tok.match(/^<\/([a-zA-Z_:][a-zA-Z0-9._:-]*)\s*>$/);
      if (!tagMatch) return { ok: false, output: '', error: `Invalid closing tag: ${tok}` };
      const tagName = tagMatch[1]!;
      const expected = stack.pop();
      if (expected !== tagName) {
        return {
          ok: false,
          output: '',
          error: expected
            ? `Mismatched closing tag </${tagName}>; expected </${expected}>.`
            : `Unexpected closing tag </${tagName}>.`,
        };
      }
    } else if (
      tok.startsWith('<') &&
      !tok.startsWith('<?') &&
      !tok.startsWith('<!--') &&
      !tok.startsWith('<!') &&
      !tok.endsWith('/>')
    ) {
      const openMatch = tok.match(/^<([a-zA-Z_:][a-zA-Z0-9._:-]*)/);
      if (!openMatch) return { ok: false, output: '', error: `Invalid opening tag: ${tok}` };
      stack.push(openMatch[1]!);
    }
  }

  if (stack.length > 0) {
    return { ok: false, output: '', error: `Unclosed XML element <${stack[stack.length - 1]}>.` };
  }

  if (mode === 'minify') {
    const minOut = tokens
      .map((t) => (t.startsWith('<') ? t.trim() : t.trim()))
      .join('');
    return { ok: true, output: minOut };
  }

  const lines: string[] = [];
  let depth = 0;
  const pad = (n: number) => ' '.repeat(Math.max(0, n) * indentSize);

  for (let idx = 0; idx < tokens.length; idx++) {
    const tok = tokens[idx]!;
    if (tok.startsWith('</')) {
      depth = Math.max(0, depth - 1);
      lines.push(`${pad(depth)}${tok.trim()}`);
    } else if (
      tok.startsWith('<?') ||
      tok.startsWith('<!--') ||
      tok.startsWith('<!') ||
      tok.endsWith('/>')
    ) {
      lines.push(`${pad(depth)}${tok.trim()}`);
    } else if (tok.startsWith('<')) {
      const next = tokens[idx + 1];
      const nextNext = tokens[idx + 2];
      const openName = tok.match(/^<([a-zA-Z_:][a-zA-Z0-9._:-]*)/)?.[1];
      if (
        next &&
        !next.startsWith('<') &&
        nextNext &&
        openName &&
        nextNext.trim() === `</${openName}>`
      ) {
        lines.push(`${pad(depth)}${tok.trim()}${next.trim()}${nextNext.trim()}`);
        idx += 2;
      } else {
        lines.push(`${pad(depth)}${tok.trim()}`);
        depth += 1;
      }
    } else {
      lines.push(`${pad(depth)}${tok.trim()}`);
    }
  }

  return { ok: true, output: lines.join('\n') };
}

function stripYamlComment(line: string): string {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!;
    if (quote) {
      if (ch === '\\' && quote === '"') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
    } else {
      if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '#' && (i === 0 || /\s/.test(line[i - 1]!))) {
        return line.slice(0, i).trimEnd();
      }
    }
  }
  return line;
}

function parseYamlScalar(raw: string): unknown {
  const s = raw.trim();
  if (s === '' || s === 'null' || s === '~') return null;
  if (s === 'true') return true;
  if (s === 'false') return false;
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    if (s.startsWith('"')) {
      return s.slice(1, -1).replace(/\\n/g, '\n').replace(/\\"/g, '"').replace(/\\\\/g, '\\');
    }
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(s)) {
    return Number(s);
  }
  if (s.startsWith('[') && s.endsWith(']')) {
    const inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(',').map((part) => parseYamlScalar(part));
  }
  return s;
}

function splitYamlKeyValue(content: string): { key: string; value?: string } | null {
  let quote: '"' | "'" | null = null;
  for (let i = 0; i < content.length; i++) {
    const ch = content[i]!;
    if (quote) {
      if (ch === '\\' && quote === '"') {
        i += 1;
        continue;
      }
      if (ch === quote) quote = null;
    } else if (ch === '"' || ch === "'") {
      quote = ch;
    } else if (ch === ':' && (i === content.length - 1 || /\s/.test(content[i + 1]!))) {
      const rawKey = content.slice(0, i).trim();
      const key =
        (rawKey.startsWith('"') && rawKey.endsWith('"')) || (rawKey.startsWith("'") && rawKey.endsWith("'"))
          ? rawKey.slice(1, -1)
          : rawKey;
      const rest = content.slice(i + 1).trim();
      return { key, value: rest === '' ? undefined : rest };
    }
  }
  return null;
}

interface YamlLine {
  indent: number;
  text: string;
  lineNo: number;
}

function parseYamlLines(lines: YamlLine[], index: number, minIndent: number): { value: unknown; nextIndex: number } {
  if (index >= lines.length) return { value: null, nextIndex: index };
  const first = lines[index]!;
  if (first.text.startsWith('- ') || first.text === '-') {
    const arr: unknown[] = [];
    let i = index;
    const seqIndent = first.indent;
    while (i < lines.length) {
      const cur = lines[i]!;
      if (cur.indent < seqIndent) break;
      if (cur.indent > seqIndent) break;
      if (!(cur.text.startsWith('- ') || cur.text === '-')) break;

      const afterDash = cur.text === '-' ? '' : cur.text.slice(2).trim();
      i += 1;
      if (!afterDash) {
        if (i < lines.length && lines[i]!.indent > seqIndent) {
          const child = parseYamlLines(lines, i, lines[i]!.indent);
          arr.push(child.value);
          i = child.nextIndex;
        } else {
          arr.push(null);
        }
      } else {
        const kv = splitYamlKeyValue(afterDash);
        if (kv) {
          const obj: Record<string, unknown> = {};
          if (kv.value !== undefined) {
            obj[kv.key] = parseYamlScalar(kv.value);
          } else if (i < lines.length && lines[i]!.indent > seqIndent + 1) {
            const child = parseYamlLines(lines, i, lines[i]!.indent);
            obj[kv.key] = child.value;
            i = child.nextIndex;
          } else {
            obj[kv.key] = null;
          }
          if (i < lines.length && lines[i]!.indent > seqIndent && !(lines[i]!.text.startsWith('- ') || lines[i]!.text === '-')) {
            const extra = parseYamlLines(lines, i, lines[i]!.indent);
            if (extra.value && typeof extra.value === 'object' && !Array.isArray(extra.value)) {
              Object.assign(obj, extra.value as Record<string, unknown>);
            }
            i = extra.nextIndex;
          }
          arr.push(obj);
        } else {
          arr.push(parseYamlScalar(afterDash));
        }
      }
    }
    return { value: arr, nextIndex: i };
  }

  const obj: Record<string, unknown> = {};
  let i = index;
  const mapIndent = first.indent;
  if (mapIndent < minIndent) return { value: {}, nextIndex: i };

  while (i < lines.length) {
    const cur = lines[i]!;
    if (cur.indent < mapIndent) break;
    if (cur.indent > mapIndent) {
      throw new Error(`Unexpected indentation at line ${cur.lineNo}.`);
    }
    if (cur.text.startsWith('- ') || cur.text === '-') break;
    const kv = splitYamlKeyValue(cur.text);
    if (!kv || !kv.key) {
      throw new Error(`Invalid YAML mapping at line ${cur.lineNo}: "${cur.text}"`);
    }
    i += 1;
    if (kv.value !== undefined) {
      obj[kv.key] = parseYamlScalar(kv.value);
    } else if (i < lines.length && (lines[i]!.indent > mapIndent || (lines[i]!.indent === mapIndent && (lines[i]!.text.startsWith('- ') || lines[i]!.text === '-')))) {
      const child = parseYamlLines(lines, i, lines[i]!.indent);
      obj[kv.key] = child.value;
      i = child.nextIndex;
    } else {
      obj[kv.key] = null;
    }
  }
  return { value: obj, nextIndex: i };
}

function parseYamlDocument(yaml: string): { ok: boolean; data?: unknown; error?: string } {
  const rawLines = yaml.replace(/\r\n/g, '\n').split('\n');
  const parsedLines: YamlLine[] = [];
  for (let idx = 0; idx < rawLines.length; idx++) {
    const lineRaw = rawLines[idx]!;
    if (/^\t+/.test(lineRaw)) {
      return { ok: false, error: `Tabs are not permitted for YAML indentation (line ${idx + 1}).` };
    }
    const stripped = stripYamlComment(lineRaw);
    const trimmed = stripped.trim();
    if (!trimmed || trimmed === '---' || trimmed === '...') continue;
    const indent = stripped.length - stripped.trimStart().length;
    parsedLines.push({ indent, text: trimmed, lineNo: idx + 1 });
  }
  if (parsedLines.length === 0) {
    return { ok: false, error: 'YAML input is empty.' };
  }
  try {
    const first = parsedLines[0]!;
    const hasTopKey = splitYamlKeyValue(first.text) !== null || first.text.startsWith('- ') || first.text === '-';
    if (!hasTopKey && parsedLines.length === 1) {
      return { ok: true, data: parseYamlScalar(first.text) };
    }
    const res = parseYamlLines(parsedLines, 0, first.indent);
    return { ok: true, data: res.value };
  } catch (err: unknown) {
    return { ok: false, error: err instanceof Error ? err.message : 'Malformed YAML syntax.' };
  }
}

function serializeYamlValue(val: unknown, indent: number, indentSize: number): string {
  const pad = ' '.repeat(indent * indentSize);
  if (val === null || val === undefined) return 'null';
  if (typeof val === 'boolean' || typeof val === 'number') return String(val);
  if (typeof val === 'string') {
    if (val === '' || /[:#\n"']|^\s|\s$/.test(val) || /^(true|false|null|~|-?\d)/.test(val)) {
      return JSON.stringify(val);
    }
    return val;
  }
  if (Array.isArray(val)) {
    if (val.length === 0) return '[]';
    return val
      .map((item) => {
        if (item !== null && typeof item === 'object') {
          const child = serializeYamlValue(item, indent + 1, indentSize);
          const firstLineCut = child.indexOf('\n');
          if (firstLineCut === -1) {
            return `${pad}- ${child.trimStart()}`;
          }
          return `${pad}- ${child.trimStart()}`;
        }
        return `${pad}- ${serializeYamlValue(item, indent + 1, indentSize)}`;
      })
      .join('\n');
  }
  const entries = Object.entries(val as Record<string, unknown>);
  if (entries.length === 0) return '{}';
  return entries
    .map(([k, v]) => {
      const safeKey = /[:#\s"']/.test(k) ? JSON.stringify(k) : k;
      if (v !== null && typeof v === 'object' && (!Array.isArray(v) ? Object.keys(v).length > 0 : v.length > 0)) {
        return `${pad}${safeKey}:\n${serializeYamlValue(v, indent + 1, indentSize)}`;
      }
      return `${pad}${safeKey}: ${serializeYamlValue(v, indent + 1, indentSize)}`;
    })
    .join('\n');
}

export function formatYamlCode(
  yaml: string,
  indentSize = 2
): { ok: boolean; output: string; error?: string } {
  const parsed = parseYamlDocument(yaml);
  if (!parsed.ok) return { ok: false, output: '', error: parsed.error };
  return { ok: true, output: serializeYamlValue(parsed.data, 0, indentSize) };
}

export function yamlToJson(
  yaml: string,
  indentSize = 2
): { ok: boolean; output: string; error?: string } {
  const parsed = parseYamlDocument(yaml);
  if (!parsed.ok) return { ok: false, output: '', error: parsed.error };
  return { ok: true, output: JSON.stringify(parsed.data, null, indentSize) };
}

const SQL_KEYWORDS = new Set([
  'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
  'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'CROSS', 'OUTER', 'ON', 'AS',
  'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'LIMIT', 'OFFSET',
  'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE', 'TABLE',
  'ALTER', 'DROP', 'UNION', 'ALL', 'WITH', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END',
  'COUNT', 'SUM', 'AVG', 'MIN', 'MAX', 'COALESCE', 'EXISTS', 'BETWEEN', 'LIKE',
]);

export function formatSqlCode(
  sql: string,
  mode: 'format' | 'minify' = 'format',
  uppercaseKeywords = true
): string {
  const tokenRe = /('(?:''|[^'])*'|"(?:""|[^"])*"|`[^`]*`|--[^\n]*|\/\*[\s\S]*?\*\/|\s+|[,();]|[a-zA-Z_][a-zA-Z0-9_]*|\d+(?:\.\d+)?|<=|>=|<>|!=|\|\||.)/g;
  const rawTokens = sql.match(tokenRe) ?? [];

  const nonWs: Array<{ text: string; kind: 'literal' | 'comment' | 'word' | 'punct' }> = [];
  for (const t of rawTokens) {
    if (/^\s+$/.test(t)) continue;
    if (t.startsWith("'") || t.startsWith('"') || t.startsWith('`')) {
      nonWs.push({ text: t, kind: 'literal' });
    } else if (t.startsWith('--') || t.startsWith('/*')) {
      nonWs.push({ text: t, kind: 'comment' });
    } else if (/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(t)) {
      const upper = t.toUpperCase();
      nonWs.push({
        text: uppercaseKeywords && SQL_KEYWORDS.has(upper) ? upper : t,
        kind: 'word',
      });
    } else {
      nonWs.push({ text: t, kind: 'punct' });
    }
  }

  if (mode === 'minify') {
    let out = '';
    for (let i = 0; i < nonWs.length; i++) {
      const cur = nonWs[i]!;
      const prev = nonWs[i - 1];
      if (cur.kind === 'comment') continue;
      if (
        prev &&
        cur.text !== ',' &&
        cur.text !== ';' &&
        cur.text !== ')' &&
        prev.text !== '('
      ) {
        out += ' ';
      }
      out += cur.text;
    }
    return out.trim();
  }

  const lines: string[] = [];
  let currentLine = '';
  let inSelectCols = false;
  const pushLine = () => {
    if (currentLine.trim()) lines.push(currentLine.trimEnd());
    currentLine = '';
  };

  for (let i = 0; i < nonWs.length; i++) {
    const cur = nonWs[i]!;
    const upper = cur.kind === 'word' ? cur.text.toUpperCase() : '';
    const nextUpper = nonWs[i + 1]?.kind === 'word' ? nonWs[i + 1]!.text.toUpperCase() : '';

    if (cur.kind === 'comment') {
      pushLine();
      lines.push(cur.text);
      continue;
    }

    if (
      (upper === 'INNER' || upper === 'LEFT' || upper === 'RIGHT' || upper === 'FULL' || upper === 'CROSS') &&
      nextUpper === 'JOIN'
    ) {
      inSelectCols = false;
      pushLine();
      currentLine = `${cur.text} ${nonWs[i + 1]!.text}`;
      i += 1;
      continue;
    }

    if ((upper === 'GROUP' || upper === 'ORDER') && nextUpper === 'BY') {
      inSelectCols = false;
      pushLine();
      currentLine = `${cur.text} ${nonWs[i + 1]!.text}`;
      i += 1;
      continue;
    }

    if (upper === 'INSERT' && nextUpper === 'INTO') {
      inSelectCols = false;
      pushLine();
      currentLine = `${cur.text} ${nonWs[i + 1]!.text}`;
      i += 1;
      continue;
    }

    if (upper === 'DELETE' && nextUpper === 'FROM') {
      inSelectCols = false;
      pushLine();
      currentLine = `${cur.text} ${nonWs[i + 1]!.text}`;
      i += 1;
      continue;
    }

    if (
      upper === 'SELECT' ||
      upper === 'FROM' ||
      upper === 'WHERE' ||
      upper === 'HAVING' ||
      upper === 'LIMIT' ||
      upper === 'OFFSET' ||
      upper === 'JOIN' ||
      upper === 'UNION' ||
      upper === 'VALUES' ||
      upper === 'UPDATE' ||
      upper === 'SET' ||
      upper === 'WITH'
    ) {
      inSelectCols = upper === 'SELECT';
      pushLine();
      currentLine = cur.text;
      continue;
    }

    if (upper === 'AND' || upper === 'OR') {
      pushLine();
      currentLine = `  ${cur.text}`;
      continue;
    }

    if (cur.text === ',') {
      currentLine += ',';
      if (inSelectCols) {
        pushLine();
        currentLine = '  ';
      }
      continue;
    }

    if (cur.text === ';') {
      currentLine += ';';
      pushLine();
      inSelectCols = false;
      continue;
    }

    if (cur.text === '(') {
      const prev = nonWs[i - 1];
      const needsSpace = prev && prev.text !== '(' && !/^(COUNT|SUM|AVG|MIN|MAX|COALESCE)$/i.test(prev.text);
      currentLine += needsSpace && !currentLine.endsWith(' ') ? ' (' : '(';
      continue;
    }

    if (cur.text === ')') {
      currentLine += ')';
      continue;
    }

    if (!currentLine || currentLine.endsWith(' ') || currentLine.endsWith('(')) {
      currentLine += cur.text;
    } else {
      currentLine += ` ${cur.text}`;
    }
  }
  pushLine();
  return lines.join('\n');
}

const MONTH_ALIASES: Record<string, number> = {
  JAN: 1, FEB: 2, MAR: 3, APR: 4, MAY: 5, JUN: 6,
  JUL: 7, AUG: 8, SEP: 9, OCT: 10, NOV: 11, DEC: 12,
};

const DOW_ALIASES: Record<string, number> = {
  SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6,
};

function parseCronField(
  expr: string,
  min: number,
  max: number,
  aliases?: Record<string, number>,
  allow7As0 = false
): Set<number> | null {
  const out = new Set<number>();
  const parts = expr.split(',');
  if (parts.some((p) => !p.trim())) return null;

  const parseVal = (raw: string): number | null => {
    const upper = raw.trim().toUpperCase();
    if (aliases && upper in aliases) return aliases[upper]!;
    if (!/^\d+$/.test(upper)) return null;
    const n = Number(upper);
    if (allow7As0 && n === 7) return 0;
    if (n < min || n > max) return null;
    return n;
  };

  for (const part of parts) {
    const [rangePart, stepPart] = part.trim().split('/');
    if (part.includes('/') && (!stepPart || !/^\d+$/.test(stepPart) || Number(stepPart) <= 0)) {
      return null;
    }
    const step = stepPart ? Number(stepPart) : 1;

    if (rangePart === '*') {
      for (let v = min; v <= max; v += step) out.add(allow7As0 && v === 7 ? 0 : v);
      continue;
    }

    if (rangePart?.includes('-')) {
      const bounds = rangePart.split('-');
      if (bounds.length !== 2) return null;
      const start = parseVal(bounds[0]!);
      const end = parseVal(bounds[1]!);
      if (start === null || end === null || start > end) return null;
      for (let v = start; v <= end; v += step) out.add(allow7As0 && v === 7 ? 0 : v);
      continue;
    }

    const single = parseVal(rangePart ?? '');
    if (single === null) return null;
    if (stepPart) {
      for (let v = single; v <= max; v += step) out.add(allow7As0 && v === 7 ? 0 : v);
    } else {
      out.add(single);
    }
  }

  return out.size > 0 ? out : null;
}

export function describeAndComputeCron(
  expr: string,
  count = 5,
  fromDate = new Date()
): {
  ok: boolean;
  summary: string;
  nextRuns: string[];
  fields?: { minute: string; hour: string; dayOfMonth: string; month: string; dayOfWeek: string };
  error?: string;
} {
  const parts = expr.trim().split(/\s+/);
  if (parts.length !== 5) {
    return {
      ok: false,
      summary: '',
      nextRuns: [],
      error: 'Cron expression must contain exactly 5 space-separated fields (minute hour day month weekday).',
    };
  }

  const [mRaw, hRaw, domRaw, monRaw, dowRaw] = parts as [string, string, string, string, string];
  const minutes = parseCronField(mRaw, 0, 59);
  const hours = parseCronField(hRaw, 0, 23);
  const doms = parseCronField(domRaw, 1, 31);
  const months = parseCronField(monRaw, 1, 12, MONTH_ALIASES);
  const dows = parseCronField(dowRaw, 0, 6, DOW_ALIASES, true);

  if (!minutes || !hours || !doms || !months || !dows) {
    return {
      ok: false,
      summary: '',
      nextRuns: [],
      error: 'One or more cron fields contain invalid numbers, ranges, or step intervals.',
    };
  }

  const domWildcard = domRaw === '*';
  const dowWildcard = dowRaw === '*';

  const cursor = new Date(Date.UTC(
    fromDate.getUTCFullYear(),
    fromDate.getUTCMonth(),
    fromDate.getUTCDate(),
    fromDate.getUTCHours(),
    fromDate.getUTCMinutes() + 1,
    0,
    0
  ));

  const nextRuns: string[] = [];
  const maxDayAdvances = 366 * 8;
  let dayAdvances = 0;

  while (nextRuns.length < count && dayAdvances < maxDayAdvances) {
    const mon = cursor.getUTCMonth() + 1;
    const dom = cursor.getUTCDate();
    const dow = cursor.getUTCDay();

    const dayMatches =
      months.has(mon) &&
      (domWildcard && dowWildcard
        ? true
        : domWildcard
          ? dows.has(dow)
          : dowWildcard
            ? doms.has(dom)
            : doms.has(dom) || dows.has(dow));

    if (!dayMatches) {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(0, 0, 0, 0);
      dayAdvances += 1;
      continue;
    }

    const h = cursor.getUTCHours();
    if (!hours.has(h)) {
      if (h === 23) {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        cursor.setUTCHours(0, 0, 0, 0);
        dayAdvances += 1;
      } else {
        cursor.setUTCHours(h + 1, 0, 0, 0);
      }
      continue;
    }

    const m = cursor.getUTCMinutes();
    if (minutes.has(m)) {
      nextRuns.push(cursor.toISOString());
    }
    if (h === 23 && m === 59) {
      dayAdvances += 1;
    }
    cursor.setUTCMinutes(m + 1);
  }

  const summary = `minute(${mRaw}) · hour(${hRaw}) · day(${domRaw}) · month(${monRaw}) · weekday(${dowRaw}) [UTC]`;
  return {
    ok: true,
    summary,
    nextRuns,
    fields: { minute: mRaw, hour: hRaw, dayOfMonth: domRaw, month: monRaw, dayOfWeek: dowRaw },
  };
}

function coerceCsvScalar(raw: string): unknown {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (trimmed === 'null') return null;
  if (/^-?(?:0|[1-9]\d*)(?:\.\d+)?$/.test(trimmed)) {
    return Number(trimmed);
  }
  return raw;
}

export function convertCsvToJson(
  csv: string,
  options: { delimiter?: string; hasHeader?: boolean } = {}
): { ok: boolean; output: string; rows: number; columns: number; error?: string } {
  const delimiter = options.delimiter ?? ',';
  const hasHeader = options.hasHeader ?? true;
  const input = csv.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!input) {
    return { ok: false, output: '', rows: 0, columns: 0, error: 'CSV input is empty.' };
  }

  const parsedRows: string[][] = [];
  let row: string[] = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i++) {
    const ch = input[i]!;
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          cell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell);
      cell = '';
    } else if (ch === '\n') {
      row.push(cell);
      parsedRows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  parsedRows.push(row);

  if (inQuotes) {
    return { ok: false, output: '', rows: 0, columns: 0, error: 'Unterminated quoted field in CSV input.' };
  }

  const nonEmptyRows = parsedRows.filter((r) => !(r.length === 1 && r[0] === ''));
  if (nonEmptyRows.length === 0) {
    return { ok: false, output: '', rows: 0, columns: 0, error: 'No CSV rows detected.' };
  }

  const colCount = Math.max(...nonEmptyRows.map((r) => r.length));

  if (!hasHeader) {
    const matrix = nonEmptyRows.map((r) => r.map((c) => coerceCsvScalar(c)));
    return {
      ok: true,
      output: JSON.stringify(matrix, null, 2),
      rows: matrix.length,
      columns: colCount,
    };
  }

  const headers = nonEmptyRows[0]!.map((h, idx) => h.trim() || `column_${idx + 1}`);
  const dataRows = nonEmptyRows.slice(1).map((r) => {
    const record: Record<string, unknown> = {};
    for (let c = 0; c < Math.max(headers.length, r.length); c++) {
      const key = headers[c] ?? `column_${c + 1}`;
      record[key] = coerceCsvScalar(r[c] ?? '');
    }
    return record;
  });

  return {
    ok: true,
    output: JSON.stringify(dataRows, null, 2),
    rows: dataRows.length,
    columns: headers.length,
  };
}

export interface DiffLineItem {
  type: 'added' | 'removed' | 'unchanged';
  text: string;
  leftLine?: number;
  rightLine?: number;
}

export function computeTextDiff(
  left: string,
  right: string
): { lines: DiffLineItem[]; added: number; removed: number; unchanged: number } {
  const a = left.replace(/\r\n/g, '\n').split('\n');
  const b = right.replace(/\r\n/g, '\n').split('\n');

  let prefix = 0;
  while (prefix < a.length && prefix < b.length && a[prefix] === b[prefix]) {
    prefix += 1;
  }

  let suffix = 0;
  while (
    suffix < a.length - prefix &&
    suffix < b.length - prefix &&
    a[a.length - 1 - suffix] === b[b.length - 1 - suffix]
  ) {
    suffix += 1;
  }

  const aMid = a.slice(prefix, a.length - suffix);
  const bMid = b.slice(prefix, b.length - suffix);
  const m = aMid.length;
  const n = bMid.length;

  const midLines: DiffLineItem[] = [];
  if (m * n > 250000) {
    // Fallback linear diff for huge inputs to preserve responsiveness
    for (let i = 0; i < m; i++) {
      midLines.push({ type: 'removed', text: aMid[i]!, leftLine: prefix + i + 1 });
    }
    for (let j = 0; j < n; j++) {
      midLines.push({ type: 'added', text: bMid[j]!, rightLine: prefix + j + 1 });
    }
  } else {
    const dp: number[][] = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
    for (let i = m - 1; i >= 0; i--) {
      for (let j = n - 1; j >= 0; j--) {
        dp[i]![j] =
          aMid[i] === bMid[j]
            ? (dp[i + 1]![j + 1] ?? 0) + 1
            : Math.max(dp[i + 1]![j] ?? 0, dp[i]![j + 1] ?? 0);
      }
    }
    let i = 0;
    let j = 0;
    while (i < m && j < n) {
      if (aMid[i] === bMid[j]) {
        midLines.push({
          type: 'unchanged',
          text: aMid[i]!,
          leftLine: prefix + i + 1,
          rightLine: prefix + j + 1,
        });
        i += 1;
        j += 1;
      } else if ((dp[i + 1]![j] ?? 0) >= (dp[i]![j + 1] ?? 0)) {
        midLines.push({ type: 'removed', text: aMid[i]!, leftLine: prefix + i + 1 });
        i += 1;
      } else {
        midLines.push({ type: 'added', text: bMid[j]!, rightLine: prefix + j + 1 });
        j += 1;
      }
    }
    while (i < m) {
      midLines.push({ type: 'removed', text: aMid[i]!, leftLine: prefix + i + 1 });
      i += 1;
    }
    while (j < n) {
      midLines.push({ type: 'added', text: bMid[j]!, rightLine: prefix + j + 1 });
      j += 1;
    }
  }

  const lines: DiffLineItem[] = [];
  for (let p = 0; p < prefix; p++) {
    lines.push({ type: 'unchanged', text: a[p]!, leftLine: p + 1, rightLine: p + 1 });
  }
  lines.push(...midLines);
  for (let s = suffix - 1; s >= 0; s--) {
    lines.push({
      type: 'unchanged',
      text: a[a.length - 1 - s]!,
      leftLine: a.length - s,
      rightLine: b.length - s,
    });
  }

  let added = 0;
  let removed = 0;
  let unchanged = 0;
  for (const item of lines) {
    if (item.type === 'added') added += 1;
    else if (item.type === 'removed') removed += 1;
    else unchanged += 1;
  }

  return { lines, added, removed, unchanged };
}

export function processUrlEncoding(
  input: string,
  action: 'encode' | 'decode',
  mode: 'component' | 'full' = 'component'
): { ok: boolean; output: string; params: Array<{ key: string; value: string }>; error?: string } {
  try {
    const output =
      action === 'encode'
        ? mode === 'component'
          ? encodeURIComponent(input)
          : encodeURI(input)
        : mode === 'component'
          ? decodeURIComponent(input)
          : decodeURI(input);

    const probe = action === 'decode' ? output : input;
    const params: Array<{ key: string; value: string }> = [];
    const qIdx = probe.indexOf('?');
    const queryStr = qIdx >= 0 ? probe.slice(qIdx + 1).split('#')[0] ?? '' : '';
    if (queryStr) {
      const sp = new URLSearchParams(queryStr);
      sp.forEach((value, key) => {
        params.push({ key, value });
      });
    } else if (probe.includes('=') && !probe.includes(' ') && !probe.includes('://')) {
      const sp = new URLSearchParams(probe);
      sp.forEach((value, key) => {
        params.push({ key, value });
      });
    }

    return { ok: true, output, params };
  } catch {
    return { ok: false, output: '', params: [], error: 'Malformed percent-encoded URL sequence.' };
  }
}

export async function computeWebCryptoHash(
  input: string,
  algorithm: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512' = 'SHA-256',
  uppercase = false
): Promise<string> {
  const bytes = new TextEncoder().encode(input);
  const digest = await globalThis.crypto.subtle.digest(algorithm, bytes);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return uppercase ? hex.toUpperCase() : hex;
}

