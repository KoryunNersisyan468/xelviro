export interface ProfitResult {
  revenue: number;
  totalCost: number;
  netProfit: number;
  grossMarginPct: number;
  markupPct: number;
  roiPct: number;
}

export function calculateProfitMetrics(params: {
  sellingPrice: number;
  unitCost: number;
  quantity: number;
  overheadCost: number;
}): ProfitResult {
  const revenue = Math.max(0, params.sellingPrice * params.quantity);
  const directCost = Math.max(0, params.unitCost * params.quantity);
  const totalCost = directCost + Math.max(0, params.overheadCost);
  const netProfit = revenue - totalCost;
  const grossMarginPct = revenue > 0 ? (netProfit / revenue) * 100 : 0;
  const markupPct = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;
  const roiPct = totalCost > 0 ? (netProfit / totalCost) * 100 : 0;

  return {
    revenue,
    totalCost,
    netProfit,
    grossMarginPct,
    markupPct,
    roiPct,
  };
}

export function generateSecurePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}): { password: string; entropyBits: number; poolSize: number } {
  let pool = '';
  if (options.lowercase) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (options.uppercase) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (options.numbers) pool += '0123456789';
  if (options.symbols) pool += '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

  const len = Math.min(128, Math.max(4, Math.floor(options.length)));
  const randomValues = new Uint32Array(len);
  globalThis.crypto.getRandomValues(randomValues);

  let password = '';
  for (let i = 0; i < len; i++) {
    password += pool[randomValues[i]! % pool.length];
  }

  const entropyBits = Math.round(len * Math.log2(pool.length) * 10) / 10;
  return {
    password,
    entropyBits,
    poolSize: pool.length,
  };
}

export function generateBusinessNames(keyword: string, style: 'technical' | 'editorial' | 'minimal'): string[] {
  const base = keyword.trim().replace(/[^a-zA-Z0-9\u0400-\u04FF\u0530-\u058F ]/g, '').trim() || 'Axis';
  const cleanRoot = base.split(/\s+/)[0] ?? 'Axis';
  const cap = cleanRoot.charAt(0).toUpperCase() + cleanRoot.slice(1);

  const prefixes: Record<typeof style, string[]> = {
    technical: ['Core', 'Metric', 'Vector', 'Proto', 'Grid', 'Caliber'],
    editorial: ['Atelier', 'Folio', 'Studio', 'Press', 'Craft', 'Bureau'],
    minimal: ['Mono', 'Form', 'Base', 'Pure', 'Kinet', 'Verve'],
  };

  const suffixes: Record<typeof style, string[]> = {
    technical: ['Lab', 'Systems', 'Works', 'Logic', 'Stack', 'Instruments'],
    editorial: ['Co', 'House', 'Journal', 'Collective', 'Foundry', 'Partners'],
    minimal: ['io', 'ly', 'hq', 'os', 'one', 'kit'],
  };

  const results = new Set<string>();
  for (const pre of prefixes[style]) {
    results.add(`${pre} ${cap}`);
    results.add(`${cap}${pre}`);
  }
  for (const suf of suffixes[style]) {
    results.add(`${cap} ${suf}`);
    results.add(`${cap}${suf.charAt(0).toUpperCase()}${suf.slice(1)}`);
  }

  return Array.from(results).slice(0, 12);
}

export interface WordMetricsResult {
  words: number;
  charsWithSpaces: number;
  charsWithoutSpaces: number;
  sentences: number;
  paragraphs: number;
  lines: number;
  readingMinutes: number;
  speakingMinutes: number;
  topKeywords: Array<{ word: string; count: number }>;
}

export function analyzeWordMetrics(text: string): WordMetricsResult {
  const normalized = text.replace(/\r\n/g, '\n');
  const trimmed = normalized.trim();
  const charsWithSpaces = normalized.length;
  const charsWithoutSpaces = normalized.replace(/\s/g, '').length;

  const wordMatches = trimmed ? trimmed.match(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu) ?? [] : [];
  const words = wordMatches.length;
  const sentences = trimmed
    ? trimmed
        .split(/[.!?։…]+(?:\s|$)/u)
        .map((s) => s.trim())
        .filter(Boolean).length
    : 0;
  const paragraphs = trimmed
    ? normalized
        .split(/\n\s*\n+/)
        .map((p) => p.trim())
        .filter(Boolean).length
    : 0;
  const lines = normalized === '' ? 0 : normalized.split('\n').length;

  const readingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 220)) : 0;
  const speakingMinutes = words > 0 ? Math.max(1, Math.ceil(words / 135)) : 0;

  const freq = new Map<string, number>();
  for (const raw of wordMatches) {
    const w = raw.toLowerCase();
    if (w.length < 3) continue;
    freq.set(w, (freq.get(w) ?? 0) + 1);
  }
  const topKeywords = Array.from(freq.entries())
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 6)
    .map(([word, count]) => ({ word, count }));

  return {
    words,
    charsWithSpaces,
    charsWithoutSpaces,
    sentences,
    paragraphs,
    lines,
    readingMinutes,
    speakingMinutes,
    topKeywords,
  };
}

export interface DateConvertResult {
  ok: boolean;
  unixSeconds: number;
  unixMs: number;
  iso: string;
  utc: string;
  local: string;
  zones: Array<{ zone: string; formatted: string }>;
  error?: string;
}

const REFERENCE_ZONES = ['UTC', 'America/New_York', 'Europe/London', 'Asia/Yerevan', 'Asia/Tokyo'];

export function convertDateTimestamp(
  input: string,
  unit: 'auto' | 's' | 'ms' = 'auto'
): DateConvertResult {
  const raw = input.trim();
  if (!raw) {
    return {
      ok: false,
      unixSeconds: 0,
      unixMs: 0,
      iso: '',
      utc: '',
      local: '',
      zones: [],
      error: 'Input timestamp or date string is empty.',
    };
  }

  let date: Date;
  if (/^-?\d+(?:\.\d+)?$/.test(raw)) {
    const num = Number(raw);
    const ms =
      unit === 's'
        ? num * 1000
        : unit === 'ms'
          ? num
          : Math.abs(num) < 1e12
            ? num * 1000
            : num;
    date = new Date(ms);
  } else {
    date = new Date(raw);
  }

  if (Number.isNaN(date.getTime())) {
    return {
      ok: false,
      unixSeconds: 0,
      unixMs: 0,
      iso: '',
      utc: '',
      local: '',
      zones: [],
      error: 'Unable to parse timestamp or ISO/RFC date string.',
    };
  }

  const unixMs = date.getTime();
  const unixSeconds = Math.floor(unixMs / 1000);
  const formatInZone = (zone: string) => {
    try {
      return new Intl.DateTimeFormat('en-CA', {
        timeZone: zone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: false,
      }).format(date);
    } catch {
      return date.toISOString();
    }
  };

  return {
    ok: true,
    unixSeconds,
    unixMs,
    iso: date.toISOString(),
    utc: date.toUTCString(),
    local: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
      date.getDate()
    ).padStart(2, '0')} ${String(date.getHours()).padStart(2, '0')}:${String(
      date.getMinutes()
    ).padStart(2, '0')}:${String(date.getSeconds()).padStart(2, '0')}`,
    zones: REFERENCE_ZONES.map((zone) => ({ zone, formatted: formatInZone(zone) })),
  };
}

