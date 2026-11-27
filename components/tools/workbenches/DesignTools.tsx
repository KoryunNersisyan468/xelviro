'use client';

import React, { useEffect, useRef, useState } from 'react';
import { Download, Plus, Trash2, Upload } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import {
  buildBoxShadowCss,
  calculateAspectRatio,
  generatePalette,
  getContrastRatio,
  hexToRgb,
  sanitizeSvgMarkup,
  type BoxShadowLayer,
  type HarmonyMode,
} from '@/lib/tools/engines/design';
import { CodeHighlightSurface } from '@/components/common/CodeHighlightSurface';
import { CopyButton } from '../ToolShell';

const SAMPLE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" width="120" height="120">
  <rect x="10" y="10" width="100" height="100" rx="14" fill="#18181B" />
  <circle cx="60" cy="60" r="28" fill="#EA580C" />
  <path d="M48 60H72M60 48V72" stroke="#F7F5F0" stroke-width="5" stroke-linecap="round" />
</svg>`;

export function DesignWorkbench({ slug, dict }: { slug: string; dict: Dictionary }) {
  // Image Compressor / Resizer / Converter shared state
  const [imgName, setImgName] = useState<string>('');
  const [origSize, setOrigSize] = useState<number>(0);
  const [origDims, setOrigDims] = useState<{ w: number; h: number }>({ w: 0, h: 0 });
  const [sourceUrl, setSourceUrl] = useState<string>('');
  const [outputUrl, setOutputUrl] = useState<string>('');
  const [outputBytes, setOutputBytes] = useState<number>(0);
  const [quality, setQuality] = useState<number>(0.8);
  const [targetMime, setTargetMime] = useState<'image/webp' | 'image/jpeg' | 'image/png'>('image/webp');
  const [resizeW, setResizeW] = useState<number>(800);
  const [resizeH, setResizeH] = useState<number>(600);
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const activeBlobUrlRef = useRef<string>('');

  // Color Palette
  const [baseHex, setBaseHex] = useState('#EA580C');
  const [harmony, setHarmony] = useState<HarmonyMode>('analogous');

  // Gradient
  const [gradType, setGradType] = useState<'linear' | 'radial' | 'conic'>('linear');
  const [gradAngle, setGradAngle] = useState(135);
  const [gradC1, setGradC1] = useState('#EA580C');
  const [gradC2, setGradC2] = useState('#2563EB');

  // Favicon
  const [favText, setFavText] = useState('XV');
  const [favBg, setFavBg] = useState('#07182C');
  const [favFg, setFavFg] = useState('#FF941F');
  const [favRadius, setFavRadius] = useState(18);

  // SVG Previewer
  const [svgCode, setSvgCode] = useState(SAMPLE_SVG);

  // Aspect Ratio Calculator
  const [arWidth, setArWidth] = useState(1920);
  const [arHeight, setArHeight] = useState(1080);
  const [arTargetW, setArTargetW] = useState<string>('1280');
  const [arTargetH, setArTargetH] = useState<string>('720');
  const [arLockMode, setArLockMode] = useState<'width' | 'height'>('width');

  // Box Shadow Generator
  const [shadowLayers, setShadowLayers] = useState<BoxShadowLayer[]>([
    { x: 0, y: 12, blur: 28, spread: -6, color: '#07182C', opacity: 0.22, inset: false },
  ]);
  const [activeLayerIdx, setActiveLayerIdx] = useState(0);

  // Revoke last created Blob URL on unmount
  useEffect(() => {
    return () => {
      if (activeBlobUrlRef.current) {
        URL.revokeObjectURL(activeBlobUrlRef.current);
        activeBlobUrlRef.current = '';
      }
    };
  }, []);

  // Process uploaded image on Canvas whenever parameters change
  useEffect(() => {
    if (!sourceUrl) return;
    let cancelled = false;
    const img = new Image();
    img.onload = () => {
      if (cancelled) return;
      const canvas = document.createElement('canvas');
      const w = slug === 'image-resizer' ? Math.max(1, resizeW) : img.naturalWidth;
      const h = slug === 'image-resizer' ? Math.max(1, resizeH) : img.naturalHeight;
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (targetMime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, w, h);
      }
      ctx.drawImage(img, 0, 0, w, h);
      const mime =
        slug === 'image-format-converter' || slug === 'image-compressor' ? targetMime : 'image/png';
      canvas.toBlob(
        (blob) => {
          if (!blob || cancelled) return;
          setOutputBytes(blob.size);
          const nextUrl = URL.createObjectURL(blob);
          if (activeBlobUrlRef.current) {
            URL.revokeObjectURL(activeBlobUrlRef.current);
          }
          activeBlobUrlRef.current = nextUrl;
          setOutputUrl(nextUrl);
        },
        mime,
        quality
      );
    };
    img.src = sourceUrl;
    return () => {
      cancelled = true;
    };
  }, [sourceUrl, quality, targetMime, resizeW, resizeH, slug]);

  const handleImageFile = (file: File | undefined) => {
    if (!file) return;
    setImgName(file.name);
    setOrigSize(file.size);
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result);
      const probe = new Image();
      probe.onload = () => {
        setOrigDims({ w: probe.naturalWidth, h: probe.naturalHeight });
        setResizeW(probe.naturalWidth);
        setResizeH(probe.naturalHeight);
        setSourceUrl(dataUrl);
      };
      probe.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  if (slug === 'image-compressor' || slug === 'image-resizer' || slug === 'image-format-converter') {
    const ext = targetMime === 'image/png' ? 'png' : targetMime === 'image/jpeg' ? 'jpg' : 'webp';
    const baseName = imgName ? imgName.replace(/\.[^.]+$/, '') : 'xelviro-image';
    const savedPct = origSize > 0 ? Math.round(((origSize - outputBytes) / origSize) * 100) : 0;

    return (
      <div className="space-y-5">
        <label className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-canvas)] p-8 text-center cursor-pointer hover:border-[var(--accent-primary)] transition-colors">
          <Upload className="h-6 w-6 text-[var(--accent-primary)] mb-2" />
          <span className="text-sm font-medium text-[var(--text-primary)]">
            {imgName || dict.workbench.selectImageFile}
          </span>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => handleImageFile(e.target.files?.[0])}
            className="hidden"
          />
        </label>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          {slug === 'image-compressor' || slug === 'image-format-converter' ? (
            <>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.outputFormat}
                </label>
                <select
                  value={targetMime}
                  onChange={(e) => setTargetMime(e.target.value as 'image/webp' | 'image/jpeg' | 'image/png')}
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
                >
                  <option value="image/webp">WebP</option>
                  <option value="image/jpeg">JPEG</option>
                  <option value="image/png">PNG</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.qualityLabel}: {Math.round(quality * 100)}%
                </label>
                <input
                  type="range"
                  min={0.1}
                  max={1}
                  step={0.05}
                  value={quality}
                  onChange={(e) => setQuality(Number(e.target.value))}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
            </>
          ) : null}

          {slug === 'image-resizer' ? (
            <>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.widthPx}
                </label>
                <input
                  type="number"
                  min={16}
                  max={4096}
                  value={resizeW}
                  onChange={(e) => {
                    const nextW = Math.max(16, Number(e.target.value) || 16);
                    setResizeW(nextW);
                    if (lockAspect && origDims.w > 0) {
                      setResizeH(Math.round((nextW * origDims.h) / origDims.w));
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.heightPx}
                </label>
                <input
                  type="number"
                  min={16}
                  max={4096}
                  value={resizeH}
                  onChange={(e) => {
                    const nextH = Math.max(16, Number(e.target.value) || 16);
                    setResizeH(nextH);
                    if (lockAspect && origDims.h > 0) {
                      setResizeW(Math.round((nextH * origDims.w) / origDims.h));
                    }
                  }}
                  className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
                />
              </div>
              <label className="inline-flex h-10 items-center gap-2 text-xs text-[var(--text-secondary)] cursor-pointer">
                <input
                  type="checkbox"
                  checked={lockAspect}
                  onChange={(e) => setLockAspect(e.target.checked)}
                  className="accent-[var(--accent-primary)]"
                />
                <span>{dict.workbench.lockAspect}</span>
              </label>
            </>
          ) : null}
        </div>

        {outputUrl ? (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono tabular-nums">
              <div className="flex flex-wrap items-center gap-3 text-[var(--text-secondary)]">
                <span>
                  {dict.workbench.originalSize}: {(origSize / 1024).toFixed(1)} KB ({origDims.w}×{origDims.h})
                </span>
                <span>·</span>
                <span>
                  {dict.workbench.processedSize}: {(outputBytes / 1024).toFixed(1)} KB
                </span>
                <span>·</span>
                <span className="text-emerald-600 dark:text-emerald-400">
                  {dict.workbench.savedLabel}: {savedPct}%
                </span>
              </div>
              <a
                href={outputUrl}
                download={`${baseName}-processed.${slug === 'image-resizer' ? 'png' : ext}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 font-sans text-xs font-semibold text-white"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{dict.toolActions.download}</span>
              </a>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={outputUrl}
              alt={dict.workbench.livePreview}
              className="max-h-72 rounded-md border border-[var(--border-hairline)] object-contain mx-auto"
            />
          </div>
        ) : null}
      </div>
    );
  }

  if (slug === 'color-palette-generator') {
    const normalizedHex = /^#[0-9A-Fa-f]{6}$/.test(baseHex.trim()) ? baseHex.trim().toUpperCase() : '#EA580C';
    const isHexValid = hexToRgb(baseHex) !== null;
    const colors = generatePalette(normalizedHex, harmony);
    const cssVars = colors.map((c, idx) => `--color-${idx + 1}: ${c};`).join('\n');

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.baseHex}</label>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={normalizedHex}
                  onChange={(e) => setBaseHex(e.target.value.toUpperCase())}
                  className="h-10 w-14 cursor-pointer rounded border border-[var(--border-hairline)]"
                />
                <input
                  dir="ltr"
                  type="text"
                  value={baseHex}
                  onChange={(e) => setBaseHex(e.target.value.toUpperCase())}
                  className="h-10 w-28 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm text-left"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.harmonyLabel}</label>
              <select
                value={harmony}
                onChange={(e) => setHarmony(e.target.value as HarmonyMode)}
                className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="analogous">{dict.workbench.harmonyAnalogous}</option>
                <option value="complementary">{dict.workbench.harmonyComplementary}</option>
                <option value="triadic">{dict.workbench.harmonyTriadic}</option>
                <option value="monochromatic">{dict.workbench.harmonyMonochromatic}</option>
              </select>
            </div>
          </div>
          <CopyButton value={cssVars} label={dict.workbench.copyCssVars} copiedLabel={dict.toolActions.copied} />
        </div>

        {!isHexValid ? (
          <div className="rounded-lg border border-amber-300 dark:border-amber-800 bg-amber-50/70 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-800 dark:text-amber-200">
            {dict.workbench.invalidHexError}
          </div>
        ) : null}

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
          {colors.map((hex) => {
            const onWhite = getContrastRatio(hex, '#FFFFFF');
            const onBlack = getContrastRatio(hex, '#18181B');
            const passLabel = (ratio: number) =>
              ratio >= 4.5
                ? dict.workbench.wcagAaPass
                : ratio >= 3
                  ? dict.workbench.wcagAaLarge
                  : dict.workbench.wcagAaFail;
            return (
              <div key={hex} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
                <div className="h-28 w-full flex items-end p-2" style={{ backgroundColor: hex }}>
                  <span
                    className="rounded px-1.5 py-0.5 text-[10px] font-semibold"
                    style={{ color: onWhite >= onBlack ? '#FFFFFF' : '#18181B' }}
                  >
                    {dict.workbench.sampleUiText}
                  </span>
                </div>
                <div className="p-3 space-y-1 font-mono text-xs tabular-nums">
                  <div dir="ltr" className="font-semibold text-[var(--text-primary)] text-start">{hex}</div>
                  <div dir="ltr" className="text-[var(--text-muted)] text-start">
                    #FFF: {onWhite}:1 ({passLabel(onWhite)})
                  </div>
                  <div dir="ltr" className="text-[var(--text-muted)] text-start">
                    #18181B: {onBlack}:1 ({passLabel(onBlack)})
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (slug === 'gradient-generator') {
    const cssRule =
      gradType === 'linear'
        ? `linear-gradient(${gradAngle}deg, ${gradC1}, ${gradC2})`
        : gradType === 'radial'
          ? `radial-gradient(circle, ${gradC1}, ${gradC2})`
          : `conic-gradient(from ${gradAngle}deg, ${gradC1}, ${gradC2}, ${gradC1})`;
    const fullCss = `background: ${cssRule};`;

    return (
      <div className="space-y-5">
        <div className="h-56 w-full rounded-xl border border-[var(--border-hairline)]" style={{ background: cssRule }} />
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-end">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.formatStyle}</label>
            <select
              value={gradType}
              onChange={(e) => setGradType(e.target.value as 'linear' | 'radial' | 'conic')}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="linear">Linear</option>
              <option value="radial">Radial</option>
              <option value="conic">Conic</option>
            </select>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              {dict.workbench.angleDeg} ({gradAngle}°)
            </label>
            <input
              type="range"
              min={0}
              max={360}
              value={gradAngle}
              onChange={(e) => setGradAngle(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.colorStop1}</label>
            <input
              type="color"
              value={gradC1}
              onChange={(e) => setGradC1(e.target.value)}
              className="h-10 w-full cursor-pointer rounded border border-[var(--border-hairline)]"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.colorStop2}</label>
            <input
              type="color"
              value={gradC2}
              onChange={(e) => setGradC2(e.target.value)}
              className="h-10 w-full cursor-pointer rounded border border-[var(--border-hairline)]"
            />
          </div>
        </div>
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.gradientCss}</span>
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
            <code dir="ltr" className="font-mono text-xs break-all text-left">{fullCss}</code>
            <CopyButton value={fullCss} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'favicon-generator') {
    const downloadPng = (size: number) => {
      const canvas = document.createElement('canvas');
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      const r = (favRadius / 100) * (size / 2);
      ctx.beginPath();
      ctx.roundRect(0, 0, size, size, r);
      ctx.fillStyle = favBg;
      ctx.fill();
      ctx.fillStyle = favFg;
      ctx.font = `700 ${Math.round(size * 0.46)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(favText.slice(0, 3), size / 2, size / 2 + size * 0.03);
      const url = canvas.toDataURL('image/png');
      const a = document.createElement('a');
      a.href = url;
      a.download = `favicon-${size}x${size}.png`;
      a.click();
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="space-y-4">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.badgeText}</label>
            <input
              dir="auto"
              type="text"
              maxLength={3}
              value={favText}
              onChange={(e) => setFavText(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm font-semibold"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.backgroundColor}</label>
              <input
                type="color"
                value={favBg}
                onChange={(e) => setFavBg(e.target.value)}
                className="h-10 w-full rounded border border-[var(--border-hairline)]"
              />
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.textColor}</label>
              <input
                type="color"
                value={favFg}
                onChange={(e) => setFavFg(e.target.value)}
                className="h-10 w-full rounded border border-[var(--border-hairline)]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">
              {dict.workbench.cornerRadius} ({favRadius}%)
            </label>
            <input
              type="range"
              min={0}
              max={100}
              value={favRadius}
              onChange={(e) => setFavRadius(Number(e.target.value))}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            {[16, 32, 64, 180].map((size) => (
              <button
                key={size}
                type="button"
                onClick={() => downloadPng(size)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs font-medium hover:border-[var(--accent-primary)]"
              >
                <Download className="h-3.5 w-3.5" />
                <span dir="ltr">{size}×{size} PNG</span>
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-10 space-y-4">
          <div
            className="flex h-28 w-28 items-center justify-center text-4xl font-bold select-none"
            style={{
              backgroundColor: favBg,
              color: favFg,
              borderRadius: `${favRadius / 2}%`,
            }}
          >
            {favText.slice(0, 3)}
          </div>
          <span className="text-xs font-mono text-[var(--text-muted)]">{dict.workbench.livePreview}</span>
        </div>
      </div>
    );
  }

  if (slug === 'aspect-ratio-calculator') {
    const targetNumW = arLockMode === 'width' ? Number(arTargetW) || 0 : undefined;
    const targetNumH = arLockMode === 'height' ? Number(arTargetH) || 0 : undefined;
    const res = calculateAspectRatio(arWidth, arHeight, targetNumW, targetNumH);
    const cssSnippet = `aspect-ratio: ${res.cssAspectRatio};`;
    const presets = [
      { label: '16:9', w: 1920, h: 1080 },
      { label: '4:3', w: 1600, h: 1200 },
      { label: '1:1', w: 1080, h: 1080 },
      { label: '9:16', w: 1080, h: 1920 },
      { label: '21:9', w: 2560, h: 1080 },
    ];

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center gap-2">
          {presets.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => {
                setArWidth(p.w);
                setArHeight(p.h);
                setArTargetW(String(p.w));
                setArTargetH(String(p.h));
              }}
              className="h-9 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs font-medium text-[var(--text-secondary)] hover:border-[var(--accent-primary)] hover:text-[var(--text-primary)]"
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.widthPx}</label>
            <input
              dir="ltr"
              type="number"
              min={1}
              value={arWidth}
              onChange={(e) => setArWidth(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.heightPx}</label>
            <input
              dir="ltr"
              type="number"
              min={1}
              value={arHeight}
              onChange={(e) => setArHeight(Math.max(1, Number(e.target.value) || 1))}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.aspectTargetWidth}</label>
            <input
              dir="ltr"
              type="number"
              min={1}
              value={arLockMode === 'width' ? arTargetW : String(res.computedWidth)}
              onChange={(e) => {
                setArLockMode('width');
                setArTargetW(e.target.value);
              }}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.aspectTargetHeight}</label>
            <input
              dir="ltr"
              type="number"
              min={1}
              value={arLockMode === 'height' ? arTargetH : String(res.computedHeight)}
              onChange={(e) => {
                setArLockMode('height');
                setArTargetH(e.target.value);
              }}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <div className="text-xs text-[var(--text-muted)]">{dict.workbench.aspectSimplifiedRatio}</div>
              <div dir="ltr" className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--accent-primary)]">
                {res.ratioLabel}
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <div className="text-xs text-[var(--text-muted)]">W / H</div>
              <div dir="ltr" className="mt-1 font-mono text-2xl font-bold tabular-nums text-[var(--text-primary)]">
                {res.decimalRatio}
              </div>
            </div>
            <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
              <div className="text-xs text-[var(--text-muted)]">{dict.workbench.livePreview}</div>
              <div dir="ltr" className="mt-1 font-mono text-lg font-bold tabular-nums text-[var(--text-primary)]">
                {res.computedWidth}×{res.computedHeight}
              </div>
            </div>
            <div className="sm:col-span-3 flex items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3">
              <code dir="ltr" className="font-mono text-xs text-[var(--text-primary)]">{cssSnippet}</code>
              <CopyButton value={cssSnippet} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
            </div>
          </div>

          <div className="md:col-span-5 flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 min-h-[200px]">
            <div
              className="flex items-center justify-center rounded-lg border-2 border-[#2166F5] bg-[#2166F5]/10 font-mono text-xs font-semibold text-[#2166F5] dark:text-[#60A5FA]"
              style={{
                width: arWidth >= arHeight ? '180px' : `${Math.max(44, Math.round((arWidth / arHeight) * 140))}px`,
                height: arWidth >= arHeight ? `${Math.max(44, Math.round((arHeight / arWidth) * 180))}px` : '140px',
              }}
            >
              <span dir="ltr">{res.ratioLabel}</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'box-shadow-generator') {
    const safeIdx = Math.min(activeLayerIdx, Math.max(0, shadowLayers.length - 1));
    const currentLayer = shadowLayers[safeIdx] ?? shadowLayers[0]!;
    const cssDeclaration = buildBoxShadowCss(shadowLayers);
    const cssValueOnly = cssDeclaration.replace(/^box-shadow:\s*/, '').replace(/;$/, '');

    const updateLayer = (patch: Partial<BoxShadowLayer>) => {
      setShadowLayers((prev) => prev.map((l, idx) => (idx === safeIdx ? { ...l, ...patch } : l)));
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                {shadowLayers.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveLayerIdx(idx)}
                    className={`h-8 rounded-md border px-2.5 font-mono text-xs font-medium ${
                      idx === safeIdx
                        ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                        : 'border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)]'
                    }`}
                  >
                    #{idx + 1}
                  </button>
                ))}
                {shadowLayers.length < 4 ? (
                  <button
                    type="button"
                    onClick={() => {
                      setShadowLayers((prev) => [
                        ...prev,
                        { x: 0, y: 4, blur: 12, spread: 0, color: '#2166F5', opacity: 0.14, inset: false },
                      ]);
                      setActiveLayerIdx(shadowLayers.length);
                    }}
                    className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{dict.toolActions.addItem}</span>
                  </button>
                ) : null}
              </div>
              {shadowLayers.length > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setShadowLayers((prev) => prev.filter((_, idx) => idx !== safeIdx));
                    setActiveLayerIdx(0);
                  }}
                  className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-hairline)] px-2.5 text-xs text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>{dict.toolActions.remove}</span>
                </button>
              ) : null}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.shadowOffsetX}: {currentLayer.x}px
                </label>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={currentLayer.x}
                  onChange={(e) => updateLayer({ x: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.shadowOffsetY}: {currentLayer.y}px
                </label>
                <input
                  type="range"
                  min={-60}
                  max={60}
                  value={currentLayer.y}
                  onChange={(e) => updateLayer({ y: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.shadowBlur}: {currentLayer.blur}px
                </label>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={currentLayer.blur}
                  onChange={(e) => updateLayer({ blur: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.shadowSpread}: {currentLayer.spread}px
                </label>
                <input
                  type="range"
                  min={-40}
                  max={40}
                  value={currentLayer.spread}
                  onChange={(e) => updateLayer({ spread: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-xs text-[var(--text-muted)] mb-1">
                  {dict.workbench.shadowOpacity}: {Math.round(currentLayer.opacity * 100)}%
                </label>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={currentLayer.opacity}
                  onChange={(e) => updateLayer({ opacity: Number(e.target.value) })}
                  className="w-full accent-[var(--accent-primary)]"
                />
              </div>
              <div className="flex items-end gap-3">
                <input
                  type="color"
                  value={currentLayer.color}
                  onChange={(e) => updateLayer({ color: e.target.value.toUpperCase() })}
                  className="h-9 w-14 cursor-pointer rounded border border-[var(--border-hairline)]"
                />
                <label className="inline-flex h-9 items-center gap-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs text-[var(--text-secondary)] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={currentLayer.inset}
                    onChange={(e) => updateLayer({ inset: e.target.checked })}
                    className="accent-[var(--accent-primary)]"
                  />
                  <span>{dict.workbench.shadowInset}</span>
                </label>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-[#F5F6F8] dark:bg-[#0B2038] p-12 min-h-[260px]">
            <div
              className="h-36 w-56 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] flex items-center justify-center text-xs font-mono font-semibold text-[var(--text-secondary)]"
              style={{ boxShadow: cssValueOnly }}
            >
              {dict.workbench.livePreview}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[var(--text-muted)]">{dict.workbench.shadowCssOutput}</span>
            <CopyButton value={cssDeclaration} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
          <CodeHighlightSurface code={cssDeclaration} language="css" />
        </div>
      </div>
    );
  }

  // SVG Previewer
  const safeSvg = sanitizeSvgMarkup(svgCode);
  const minifiedSvg = safeSvg.replace(/>\s+</g, '><').replace(/\s{2,}/g, ' ').trim();
  const downloadSvg = () => {
    const blob = new Blob([safeSvg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'graphic.svg';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSvgCode(SAMPLE_SVG)}
            className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {dict.toolActions.sample}
          </button>
          <button
            type="button"
            onClick={() => setSvgCode('')}
            className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            {dict.toolActions.clear}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <CopyButton
            value={minifiedSvg}
            label={dict.workbench.copySanitized}
            copiedLabel={dict.toolActions.copied}
          />
          <button
            type="button"
            onClick={downloadSvg}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white"
          >
            <Download className="h-3.5 w-3.5" />
            <span>SVG</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.svgSourceLabel}</span>
          <textarea
            dir="ltr"
            value={svgCode}
            onChange={(e) => setSvgCode(e.target.value)}
            rows={12}
            spellCheck={false}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-xs text-left"
          />
        </div>
        <div className="space-y-1.5">
          <span className="block text-xs text-[var(--text-muted)]">{dict.workbench.livePreview}</span>
          <div className="flex items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 min-h-[260px]">
            <div className="max-w-full max-h-60" dangerouslySetInnerHTML={{ __html: safeSvg }} />
          </div>
        </div>
      </div>
    </div>
  );
}
