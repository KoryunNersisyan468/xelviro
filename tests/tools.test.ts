import { describe, expect, it } from 'vitest';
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
import {
  analyzeWordMetrics,
  calculateProfitMetrics,
  convertDateTimestamp,
  generateBusinessNames,
  generateSecurePassword,
} from '@/lib/tools/engines/business';
import { convertUnits, evaluateScientificExpression } from '@/lib/tools/engines/education';
import {
  buildBoxShadowCss,
  calculateAspectRatio,
  generatePalette,
  getContrastRatio,
  sanitizeSvgMarkup,
} from '@/lib/tools/engines/design';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { AI_MODULES } from '@/lib/ai/modules';
import { INITIAL_BLOG_ARTICLES } from '@/lib/blog/posts';
import { LOCALES, LOCALE_META } from '@/lib/i18n/config';
import { getDictionary, switchLocalePath } from '@/lib/i18n';

describe('XELVIRO Registry & 13-Language Localization Integrity', () => {
  it('registers all 50 unique tools, 5 categories, 8 AI modules, and 9 blog articles', () => {
    expect(TOOL_REGISTRY).toHaveLength(50);
    expect(new Set(TOOL_REGISTRY.map((t) => t.slug)).size).toBe(50);
    expect(TOOL_CATEGORIES).toHaveLength(5);
    expect(AI_MODULES).toHaveLength(8);
    expect(new Set(AI_MODULES.map((m) => m.slug)).size).toBe(8);
    expect(INITIAL_BLOG_ARTICLES).toHaveLength(9);
  });

  it('provides complete 13-language translations for every tool, category, AI module, and blog article', () => {
    expect(LOCALES).toHaveLength(13);
    for (const loc of LOCALES) {
      const dict = getDictionary(loc);
      expect(dict.brand.name).toBe('XELVIRO');
      expect(dict.home.howSteps).toHaveLength(3);
      expect(LOCALE_META[loc].nativeName.length).toBeGreaterThan(1);
      expect(LOCALE_META[loc].flag.length).toBeGreaterThan(0);

      for (const cat of TOOL_CATEGORIES) {
        expect(cat.name[loc].trim().length).toBeGreaterThan(1);
        expect(cat.description[loc].trim().length).toBeGreaterThan(5);
      }

      for (const tool of TOOL_REGISTRY) {
        expect(tool.name[loc].trim().length).toBeGreaterThan(1);
        expect(tool.description[loc].trim().length).toBeGreaterThan(6);
      }

      for (const mod of AI_MODULES) {
        expect(mod.name[loc].trim().length).toBeGreaterThan(1);
        expect(mod.description[loc].trim().length).toBeGreaterThan(6);
        expect(mod.placeholder[loc].trim().length).toBeGreaterThan(6);
      }

      for (const post of INITIAL_BLOG_ARTICLES) {
        expect(post.title[loc].trim().length).toBeGreaterThan(4);
        expect(post.excerpt[loc].trim().length).toBeGreaterThan(10);
        expect(post.body[loc].length).toBeGreaterThanOrEqual(2);
      }
    }
  });

  it('preserves routes and query parameters when switching across all 13 locales', () => {
    expect(switchLocalePath('/en/tools/json-formatter', 'ru')).toBe('/ru/tools/json-formatter');
    expect(switchLocalePath('/ru/ai/ai-writing-assistant', 'hy')).toBe('/hy/ai/ai-writing-assistant');
    expect(switchLocalePath('/zh-CN/tools?cat=developer&q=json', 'ar')).toBe('/ar/tools?cat=developer&q=json');
    expect(switchLocalePath('/es/tools/unit-converter', 'hi', '?from=km')).toBe('/hi/tools/unit-converter?from=km');
    expect(switchLocalePath('/fr/explore', 'zh-CN')).toBe('/zh-CN/explore');
    expect(switchLocalePath('/de/tools/sql-formatter', 'ja')).toBe('/ja/tools/sql-formatter');
    expect(switchLocalePath('/pt/tools/pomodoro-timer', 'ko')).toBe('/ko/tools/pomodoro-timer');
    expect(switchLocalePath('/ko/tools/hash-generator', 'it', '?algo=sha256')).toBe('/it/tools/hash-generator?algo=sha256');
  });
});

describe('Developer Tool Engines', () => {
  it('formats, sorts, minifies, and validates JSON accurately', () => {
    const formatted = processJson('{"b":1,"a":2}', { indent: 2, sortKeys: true });
    expect(formatted.ok).toBe(true);
    expect(formatted.output).toBe('{\n  "a": 2,\n  "b": 1\n}');

    const minified = processJson('{\n  "a": 1\n}', { minify: true });
    expect(minified.ok).toBe(true);
    expect(minified.output).toBe('{"a":1}');

    const invalid = processJson('{"a": }');
    expect(invalid.ok).toBe(false);
  });

  it('encodes and decodes UTF-8 strings across scripts in Base64', () => {
    const sample = 'XELVIRO · Բարև · Привет · مرحبا · नमस्ते · 中文 · 한국어';
    const encoded = encodeBase64Utf8(sample);
    const decoded = decodeBase64Utf8(encoded);
    expect(decoded.ok).toBe(true);
    expect(decoded.output).toBe(sample);
  });

  it('decodes JWT headers and claims cleanly', () => {
    const token =
      'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjMiLCJyb2xlIjoiYWRtaW4ifQ.sig';
    const decoded = decodeJwtToken(token);
    expect(decoded.ok).toBe(true);
    expect(decoded.header?.alg).toBe('HS256');
    expect(decoded.payload?.role).toBe('admin');
  });

  it('generates valid UUID v4 and v7 identifiers', () => {
    expect(generateUuidV4()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(generateUuidV7()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  });

  it('matches regex patterns and formats HTML/CSS', () => {
    const rx = testRegex('([a-z]+)@([a-z]+)', 'g', 'hi@lab and dev@box');
    expect(rx.ok).toBe(true);
    expect(rx.matches).toHaveLength(2);
    expect(formatHtmlCode('<div><p>Hello</p></div>')).toContain('  <p>');
    expect(formatCssCode('.a{color:red;}', 'minify')).toBe('.a{color:red}');
  });

  it('converts Markdown safely to HTML without executing raw script or javascript URIs', () => {
    const html = parseMarkdownToHtml(
      '# Title\n\n<script>alert(1)</script>\n\n[bad](javascript:alert(1)) & [good](https://xelviro.example)\n\n- **Bold** item'
    );
    expect(html).toContain('<h1>Title</h1>');
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(html).not.toContain('javascript:');
    expect(html).toContain('href="https://xelviro.example"');
    expect(html).toContain('<li><strong>Bold</strong> item</li>');
  });

  it('formats, minifies, and validates XML', () => {
    const okRes = formatXmlCode('<root><item id="1">XELVIRO</item></root>', 'format', 2);
    expect(okRes.ok).toBe(true);
    expect(okRes.output).toContain('  <item id="1">XELVIRO</item>');

    const minRes = formatXmlCode('<root>\n  <a>1</a>\n</root>', 'minify');
    expect(minRes.ok).toBe(true);
    expect(minRes.output).toBe('<root><a>1</a></root>');

    const badRes = formatXmlCode('<root><a>1</b></root>');
    expect(badRes.ok).toBe(false);
  });

  it('parses, formats, and converts YAML to JSON', () => {
    const yamlSrc = 'name: xelviro\ntools: 50\nlocales:\n  - en\n  - ja';
    const fmt = formatYamlCode(yamlSrc, 2);
    expect(fmt.ok).toBe(true);
    expect(fmt.output).toContain('tools: 50');

    const jsonRes = yamlToJson(yamlSrc, 2);
    expect(jsonRes.ok).toBe(true);
    expect(JSON.parse(jsonRes.output)).toEqual({ name: 'xelviro', tools: 50, locales: ['en', 'ja'] });

    const tabErr = formatYamlCode('a:\n\tb: 1');
    expect(tabErr.ok).toBe(false);
  });

  it('formats SQL while preserving quoted string literals', () => {
    const formatted = formatSqlCode("select id, 'from where' as note from users where active = true;", 'format', true);
    expect(formatted).toContain('SELECT');
    expect(formatted).toContain("'from where'");
    expect(formatted).toContain('\nFROM users\nWHERE');
  });

  it('validates cron expressions and calculates upcoming UTC schedules', () => {
    const cron = describeAndComputeCron('*/15 * * * *', 5, new Date('2026-11-20T10:02:00Z'));
    expect(cron.ok).toBe(true);
    expect(cron.nextRuns).toHaveLength(5);
    expect(cron.nextRuns[0]).toBe('2026-11-20T10:15:00.000Z');
    expect(cron.nextRuns[1]).toBe('2026-11-20T10:30:00.000Z');

    const invalid = describeAndComputeCron('65 * * * *');
    expect(invalid.ok).toBe(false);
  });

  it('converts RFC 4180 CSV with quoted delimiters to typed JSON', () => {
    const csv = 'name,note,count\n"Studio, Lab","Says ""Hi""",50';
    const res = convertCsvToJson(csv);
    expect(res.ok).toBe(true);
    expect(res.rows).toBe(1);
    const parsed = JSON.parse(res.output);
    expect(parsed[0]).toEqual({ name: 'Studio, Lab', note: 'Says "Hi"', count: 50 });
  });

  it('computes accurate LCS line-by-line text diffs', () => {
    const diff = computeTextDiff('alpha\nbeta\ngamma', 'alpha\nbeta-2\ngamma\ndelta');
    expect(diff.added).toBe(2);
    expect(diff.removed).toBe(1);
    expect(diff.unchanged).toBe(2);
  });

  it('encodes/decodes URLs and parses query parameters', () => {
    const enc = processUrlEncoding('https://xelviro.example/search?q=hello world&lang=hy', 'encode', 'full');
    expect(enc.ok).toBe(true);
    expect(enc.output).toContain('hello%20world');

    const dec = processUrlEncoding(enc.output, 'decode', 'full');
    expect(dec.ok).toBe(true);
    expect(dec.params).toEqual([
      { key: 'q', value: 'hello world' },
      { key: 'lang', value: 'hy' },
    ]);
  });

  it('computes deterministic Web Crypto SHA-256 digests', async () => {
    const digest = await computeWebCryptoHash('XELVIRO', 'SHA-256');
    expect(digest).toMatch(/^[0-9a-f]{64}$/);
    const digestUpper = await computeWebCryptoHash('XELVIRO', 'SHA-256', true);
    expect(digestUpper).toBe(digest.toUpperCase());
  });
});

describe('Business, Design & Education Engines', () => {
  it('computes profit metrics and high-entropy Web Crypto passwords', () => {
    const profit = calculateProfitMetrics({ sellingPrice: 100, unitCost: 40, quantity: 10, overheadCost: 100 });
    expect(profit.revenue).toBe(1000);
    expect(profit.netProfit).toBe(500);
    expect(profit.grossMarginPct).toBe(50);

    const pw = generateSecurePassword({ length: 24, uppercase: true, lowercase: true, numbers: true, symbols: true });
    expect(pw.password).toHaveLength(24);
    expect(pw.entropyBits).toBeGreaterThan(130);
    expect(generateBusinessNames('Metric', 'technical').length).toBeGreaterThan(6);
  });

  it('analyzes word metrics and converts Unix timestamps cleanly', () => {
    const metrics = analyzeWordMetrics('First sentence here. Second sentence!\n\nNew paragraph.');
    expect(metrics.words).toBe(7);
    expect(metrics.sentences).toBe(3);
    expect(metrics.paragraphs).toBe(2);

    const dateRes = convertDateTimestamp('1763640000', 's');
    expect(dateRes.ok).toBe(true);
    expect(dateRes.unixSeconds).toBe(1763640000);
    expect(dateRes.iso).toContain('T');
  });

  it('evaluates scientific expressions safely and converts units accurately', () => {
    expect(evaluateScientificExpression('sin(30) + sqrt(16)', 'DEG').value).toBeCloseTo(4.5, 5);
    expect(evaluateScientificExpression('5!', 'DEG').value).toBe(120);
    expect(evaluateScientificExpression('1/0', 'DEG').ok).toBe(false);

    expect(convertUnits('temperature', 100, 'C', 'F')).toBeCloseTo(212, 5);
    expect(convertUnits('length', 1, 'km', 'm')).toBe(1000);
  });

  it('calculates WCAG contrast, palettes, aspect ratios, box shadows, and sanitizes SVG', () => {
    expect(getContrastRatio('#000000', '#FFFFFF')).toBe(21);
    expect(generatePalette('#EA580C', 'triadic')).toHaveLength(5);

    const ar = calculateAspectRatio(1920, 1080, 1280);
    expect(ar.ratioLabel).toBe('16:9');
    expect(ar.computedHeight).toBe(720);

    const shadow = buildBoxShadowCss([
      { x: 0, y: 8, blur: 24, spread: 0, color: '#07182C', opacity: 0.2, inset: false },
    ]);
    expect(shadow).toBe('box-shadow: 0px 8px 24px 0px rgba(7, 24, 44, 0.2);');

    const cleaned = sanitizeSvgMarkup(
      '<svg><script>alert(1)</script><foreignObject><div>x</div></foreignObject><iframe src="https://evil.test" /><a xlink:href="javascript:alert(1)"><rect onclick="x()" onmouseover=y() /></a></svg>'
    );
    expect(cleaned).not.toContain('<script');
    expect(cleaned).not.toContain('<foreignObject');
    expect(cleaned).not.toContain('<iframe');
    expect(cleaned).not.toContain('onclick');
    expect(cleaned).not.toContain('onmouseover');
    expect(cleaned).not.toContain('javascript:');
  });
});
