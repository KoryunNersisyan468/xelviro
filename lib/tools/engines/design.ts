export function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return null;
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function hslToHex(h: number, s: number, l: number): string {
  const hn = ((h % 360) + 360) % 360;
  const sn = Math.max(0, Math.min(100, s)) / 100;
  const ln = Math.max(0, Math.min(100, l)) / 100;

  const k = (n: number) => (n + hn / 30) % 12;
  const a = sn * Math.min(ln, 1 - ln);
  const f = (n: number) => ln - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));

  const toHex = (x: number) =>
    Math.round(x * 255)
      .toString(16)
      .padStart(2, '0');

  return `#${toHex(f(0))}${toHex(f(8))}${toHex(f(4))}`.toUpperCase();
}

export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  const rgb = hexToRgb(hex);
  if (!rgb) return { h: 24, s: 85, l: 50 };
  const r = rgb.r / 255;
  const g = rgb.g / 255;
  const b = rgb.b / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }
  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const srgb = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * srgb[0]! + 0.7152 * srgb[1]! + 0.0722 * srgb[2]!;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const c1 = hexToRgb(hex1);
  const c2 = hexToRgb(hex2);
  if (!c1 || !c2) return 1;
  const l1 = relativeLuminance(c1.r, c1.g, c1.b);
  const l2 = relativeLuminance(c2.r, c2.g, c2.b);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Math.round(((bright + 0.05) / (dark + 0.05)) * 100) / 100;
}

export type HarmonyMode = 'analogous' | 'complementary' | 'triadic' | 'monochromatic';

export function generatePalette(baseHex: string, mode: HarmonyMode): string[] {
  const { h, s, l } = hexToHsl(baseHex);
  switch (mode) {
    case 'analogous':
      return [
        hslToHex(h - 30, s, Math.max(20, l - 10)),
        hslToHex(h - 15, s, l),
        baseHex.toUpperCase(),
        hslToHex(h + 15, s, l),
        hslToHex(h + 30, s, Math.min(82, l + 10)),
      ];
    case 'complementary':
      return [
        hslToHex(h, s, Math.max(18, l - 18)),
        baseHex.toUpperCase(),
        hslToHex(h, Math.max(15, s - 30), Math.min(90, l + 28)),
        hslToHex(h + 180, s, l),
        hslToHex(h + 180, s, Math.max(20, l - 18)),
      ];
    case 'triadic':
      return [
        baseHex.toUpperCase(),
        hslToHex(h + 120, s, l),
        hslToHex(h + 240, s, l),
        hslToHex(h, Math.max(15, s - 35), 92),
        hslToHex(h, Math.max(15, s - 25), 18),
      ];
    case 'monochromatic':
      return [
        hslToHex(h, s, 18),
        hslToHex(h, s, 34),
        baseHex.toUpperCase(),
        hslToHex(h, Math.max(15, s - 15), 72),
        hslToHex(h, Math.max(10, s - 25), 90),
      ];
  }
}

export function sanitizeSvgMarkup(svg: string): string {
  return svg
    .replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?>[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/<(iframe|object|embed|meta|base|applet)[\s\S]*?(?:\/>|<\/\1>)/gi, '')
    .replace(/\son[a-z]+\s*=\s*(?:(['"])[\s\S]*?\1|[^\s>]+)/gi, '')
    .replace(/\s(?:xlink:)?href\s*=\s*(['"])\s*(?:javascript:|vbscript:|data:(?!image\/(?:png|jpeg|webp)))[\s\S]*?\1/gi, '')
    .replace(/javascript:/gi, '')
    .trim();
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function calculateAspectRatio(
  width: number,
  height: number,
  targetWidth?: number,
  targetHeight?: number
): {
  ratioLabel: string;
  decimalRatio: number;
  computedWidth: number;
  computedHeight: number;
  cssAspectRatio: string;
} {
  const w = Math.max(1, Math.round(width || 1));
  const h = Math.max(1, Math.round(height || 1));
  const divisor = gcd(w, h);
  const rw = Math.round(w / divisor);
  const rh = Math.round(h / divisor);
  const decimalRatio = Math.round((w / h) * 1000) / 1000;

  let computedWidth = w;
  let computedHeight = h;
  if (typeof targetWidth === 'number' && targetWidth > 0) {
    computedWidth = Math.round(targetWidth);
    computedHeight = Math.max(1, Math.round((targetWidth * h) / w));
  } else if (typeof targetHeight === 'number' && targetHeight > 0) {
    computedHeight = Math.round(targetHeight);
    computedWidth = Math.max(1, Math.round((targetHeight * w) / h));
  }

  return {
    ratioLabel: `${rw}:${rh}`,
    decimalRatio,
    computedWidth,
    computedHeight,
    cssAspectRatio: `${rw} / ${rh}`,
  };
}

export interface BoxShadowLayer {
  x: number;
  y: number;
  blur: number;
  spread: number;
  color: string;
  opacity: number;
  inset: boolean;
}

export function buildBoxShadowCss(layers: BoxShadowLayer[]): string {
  if (layers.length === 0) return 'box-shadow: none;';
  const parts = layers.map((layer) => {
    const rgb = hexToRgb(layer.color) ?? { r: 7, g: 24, b: 44 };
    const alpha = Math.max(0, Math.min(1, Math.round(layer.opacity * 100) / 100));
    const insetPrefix = layer.inset ? 'inset ' : '';
    return `${insetPrefix}${Math.round(layer.x)}px ${Math.round(layer.y)}px ${Math.max(0, Math.round(layer.blur))}px ${Math.round(layer.spread)}px rgba(${rgb.r}, ${rgb.g}, ${rgb.b}, ${alpha})`;
  });
  return `box-shadow: ${parts.join(', ')};`;
}

