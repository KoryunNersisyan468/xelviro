'use client';

import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Plus, Printer, RefreshCw, Trash2 } from 'lucide-react';
import type { Dictionary } from '@/lib/i18n/types';
import {
  analyzeWordMetrics,
  calculateProfitMetrics,
  convertDateTimestamp,
  generateBusinessNames,
  generateSecurePassword,
} from '@/lib/tools/engines/business';
import { CopyButton } from '../ToolShell';

const INITIAL_PASSWORD = {
  password: 'T7#vK9@pL2$mN4&xQ8!z',
  entropyBits: 131.1,
  poolSize: 94,
};

const CURRENCIES = [
  { symbol: '$', label: 'USD ($)' },
  { symbol: '€', label: 'EUR (€)' },
  { symbol: '₽', label: 'RUB (₽)' },
  { symbol: '֏', label: 'AMD (֏)' },
  { symbol: '£', label: 'GBP (£)' },
  { symbol: '¥', label: 'JPY (¥)' },
  { symbol: '₹', label: 'INR (₹)' },
  { symbol: '﷼', label: 'SAR (﷼)' },
  { symbol: 'د.إ', label: 'AED (د.إ)' },
];

export function BusinessWorkbench({ slug, dict }: { slug: string; dict: Dictionary }) {
  // QR Code
  const [qrText, setQrText] = useState('https://xelviro.example');
  const [qrLevel, setQrLevel] = useState<'L' | 'M' | 'Q' | 'H'>('M');
  const [qrFg, setQrFg] = useState('#18181B');
  const [qrSvg, setQrSvg] = useState('');
  const [qrPng, setQrPng] = useState('');

  // Invoice (deterministic date to prevent SSR/CSR mismatch)
  const [invNumber, setInvNumber] = useState('INV-2026-001');
  const [invDate, setInvDate] = useState('2026-11-19');
  const [invFrom, setInvFrom] = useState('Digital Instrument Studio');
  const [invTo, setInvTo] = useState('Client Organization Ltd.');
  const [invCurrency, setInvCurrency] = useState('$');
  const [invTaxPct, setInvTaxPct] = useState(10);
  const [invItems, setInvItems] = useState([
    { id: '1', desc: 'Frontend Architecture & Design System', qty: 1, price: 1400 },
    { id: '2', desc: 'Localization QA (13 Languages)', qty: 4, price: 120 },
  ]);

  // Profit Calculator
  const [sellPrice, setSellPrice] = useState(120);
  const [unitCost, setUnitCost] = useState(48);
  const [qty, setQty] = useState(50);
  const [overhead, setOverhead] = useState(600);

  // Business Name
  const [brandKeyword, setBrandKeyword] = useState('Metric');
  const [brandStyle, setBrandStyle] = useState<'technical' | 'editorial' | 'minimal'>('technical');

  // Percentage Calculator
  const [pctA, setPctA] = useState(20);
  const [pctB, setPctB] = useState(250);
  const [pctFrom, setPctFrom] = useState(120);
  const [pctTo, setPctTo] = useState(156);

  // Password Generator (deterministic initial state prevents SSR/CSR hydration mismatch)
  const [pwOpts, setPwOpts] = useState({
    length: 20,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });
  const [pwOut, setPwOut] = useState(INITIAL_PASSWORD);

  // CV Builder
  const [cvName, setCvName] = useState('Arman Grigoryan');
  const [cvRole, setCvRole] = useState('Senior Full-Stack Engineer');
  const [cvLocation, setCvLocation] = useState('Yerevan · Remote');
  const [cvEmail, setCvEmail] = useState('arman@example.com');
  const [cvSummary, setCvSummary] = useState(
    'Full-stack TypeScript engineer focused on accessible web applications, localization systems, and deterministic tooling.'
  );
  const [cvExperience, setCvExperience] = useState(
    'Lead Engineer, Instrument Lab (2023–2026)\n- Architected Next.js App Router platform in 13 languages.\n- Reduced client bundle weight by 38%.'
  );
  const [cvSkills, setCvSkills] = useState('TypeScript, Next.js, React, PostgreSQL, Tailwind CSS, Testing');

  // Word Counter
  const [wordText, setWordText] = useState(
    'XELVIRO unites 50 browser-local instruments in one workspace. Every text analyzer, formatter, and converter executes locally on your device without server storage.\n\nDraft clear copy, inspect keyword frequency, and estimate reading time instantly.'
  );

  // Date/Time Converter
  const [dateInput, setDateInput] = useState('2026-11-20T12:00:00Z');
  const [dateUnit, setDateUnit] = useState<'auto' | 's' | 'ms'>('auto');

  useEffect(() => {
    if (slug !== 'qr-code-generator') return;
    let active = true;
    const payload = qrText.trim() || 'https://xelviro.example';
    void QRCode.toString(payload, {
      type: 'svg',
      errorCorrectionLevel: qrLevel,
      margin: 2,
      color: { dark: qrFg, light: '#FFFFFF' },
    })
      .then((svg) => {
        if (active) setQrSvg(svg);
      })
      .catch(() => {});

    void QRCode.toDataURL(payload, {
      width: 512,
      errorCorrectionLevel: qrLevel,
      margin: 2,
      color: { dark: qrFg, light: '#FFFFFF' },
    })
      .then((png) => {
        if (active) setQrPng(png);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [slug, qrText, qrLevel, qrFg]);

  const profitMetrics = useMemo(
    () =>
      calculateProfitMetrics({
        sellingPrice: sellPrice,
        unitCost,
        quantity: qty,
        overheadCost: overhead,
      }),
    [sellPrice, unitCost, qty, overhead]
  );

  if (slug === 'qr-code-generator') {
    const downloadSvg = () => {
      if (!qrSvg) return;
      const blob = new Blob([qrSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'qrcode.svg';
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        <div className="md:col-span-7 space-y-4">
          <div>
            <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
              {dict.workbench.qrContentLabel}
            </label>
            <textarea
              dir="ltr"
              rows={3}
              value={qrText}
              onChange={(e) => setQrText(e.target.value)}
              className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 font-mono text-sm text-left"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.workbench.qrErrorLevel}
              </label>
              <select
                value={qrLevel}
                onChange={(e) => setQrLevel(e.target.value as 'L' | 'M' | 'Q' | 'H')}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
              >
                <option value="L">L (7%)</option>
                <option value="M">M (15%)</option>
                <option value="Q">Q (25%)</option>
                <option value="H">H (30%)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[var(--text-secondary)] mb-1">
                {dict.workbench.textColor}
              </label>
              <input
                type="color"
                value={qrFg}
                onChange={(e) => setQrFg(e.target.value)}
                className="h-10 w-full cursor-pointer rounded border border-[var(--border-hairline)]"
              />
            </div>
          </div>
          <div className="flex flex-wrap gap-2 pt-2">
            <button
              type="button"
              onClick={downloadSvg}
              disabled={!qrSvg}
              className="inline-flex h-10 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
            >
              <Download className="h-3.5 w-3.5" />
              <span>{dict.workbench.qrDownloadSvg}</span>
            </button>
            {qrPng ? (
              <a
                href={qrPng}
                download="qrcode.png"
                className="inline-flex h-10 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-4 text-xs font-semibold"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{dict.workbench.qrDownloadPng} (512px)</span>
              </a>
            ) : null}
          </div>
        </div>

        <div className="md:col-span-5 flex items-center justify-center rounded-xl border border-[var(--border-hairline)] bg-white p-6">
          {qrPng ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={qrPng} alt={dict.workbench.livePreview} className="h-52 w-52 object-contain" />
          ) : null}
        </div>
      </div>
    );
  }

  if (slug === 'invoice-generator') {
    const subtotal = invItems.reduce((sum, item) => sum + item.qty * item.price, 0);
    const tax = (subtotal * invTaxPct) / 100;
    const total = subtotal + tax;

    const exportHtmlInvoice = () => {
      const dir = document.documentElement.dir === 'rtl' ? 'rtl' : 'ltr';
      const esc = (s: string) =>
        s.replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]!));
      const rowsHtml = invItems
        .map(
          (item) =>
            `<tr><td style="padding:8px;border-bottom:1px solid #e4e4e7">${esc(item.desc)}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:center">${item.qty}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:end">${invCurrency}${item.price.toFixed(2)}</td><td style="padding:8px;border-bottom:1px solid #e4e4e7;text-align:end">${invCurrency}${(item.qty * item.price).toFixed(2)}</td></tr>`
        )
        .join('');
      const html = `<!doctype html><html dir="${dir}"><head><meta charset="utf-8"><title>${esc(invNumber)}</title></head><body style="font-family:system-ui,sans-serif;max-width:760px;margin:40px auto;padding:24px;color:#18181b"><div style="display:flex;justify-content:space-between;border-bottom:2px solid #18181b;padding-bottom:16px"><div><h1 style="margin:0;font-size:20px">${esc(invFrom)}</h1><p style="margin:6px 0 0;color:#52525b">${esc(dict.workbench.billToClient)}: ${esc(invTo)}</p></div><div style="text-align:end"><strong>${esc(invNumber)}</strong><div style="color:#52525b">${esc(invDate)}</div></div></div><table style="width:100%;border-collapse:collapse;margin:24px 0"><thead><tr style="background:#f4f4f5"><th style="padding:8px;text-align:start">${esc(dict.workbench.lineItemDesc)}</th><th style="padding:8px;text-align:center">${esc(dict.workbench.quantity)}</th><th style="padding:8px;text-align:end">${esc(dict.workbench.unitCost)}</th><th style="padding:8px;text-align:end">${esc(dict.workbench.subtotal)}</th></tr></thead><tbody>${rowsHtml}</tbody></table><div style="text-align:end;line-height:1.8"><div>${esc(dict.workbench.subtotal)}: ${invCurrency}${subtotal.toFixed(2)}</div><div>${esc(dict.workbench.taxAmount)} (${invTaxPct}%): ${invCurrency}${tax.toFixed(2)}</div><div style="font-size:18px;font-weight:700">${esc(dict.workbench.totalDue)}: ${invCurrency}${total.toFixed(2)}</div></div></body></html>`;
      const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${invNumber || 'invoice'}.html`;
      a.click();
      URL.revokeObjectURL(url);
    };

    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 no-print">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.invoiceNumber}</label>
            <input
              dir="ltr"
              type="text"
              value={invNumber}
              onChange={(e) => setInvNumber(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs text-left"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.dateField}</label>
            <input
              dir="ltr"
              type="date"
              value={invDate}
              onChange={(e) => setInvDate(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.fromBusiness}</label>
            <input
              dir="auto"
              type="text"
              value={invFrom}
              onChange={(e) => setInvFrom(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.billToClient}</label>
            <input
              dir="auto"
              type="text"
              value={invTo}
              onChange={(e) => setInvTo(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.currencyLabel}</label>
              <select
                value={invCurrency}
                onChange={(e) => setInvCurrency(e.target.value)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2 text-xs"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.label} value={c.symbol}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.taxPercent}</label>
              <input
                dir="ltr"
                type="number"
                min={0}
                max={50}
                value={invTaxPct}
                onChange={(e) => setInvTaxPct(Number(e.target.value) || 0)}
                className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-xs tabular-nums"
              />
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 space-y-6">
          <div className="flex flex-wrap justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
            <div>
              <div dir="auto" className="text-lg font-bold">{invFrom}</div>
              <div dir="auto" className="text-xs text-[var(--text-muted)]">
                {dict.workbench.billToClient}: {invTo}
              </div>
            </div>
            <div className="text-end font-mono text-xs tabular-nums">
              <div dir="ltr" className="font-semibold text-sm">{invNumber}</div>
              <div dir="ltr" className="text-[var(--text-muted)]">{invDate}</div>
            </div>
          </div>

          <div className="space-y-2">
            {invItems.map((item) => (
              <div key={item.id} className="grid grid-cols-12 gap-2 items-center text-xs">
                <input
                  dir="auto"
                  type="text"
                  aria-label={dict.workbench.lineItemDesc}
                  value={item.desc}
                  onChange={(e) =>
                    setInvItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, desc: e.target.value } : x))
                    )
                  }
                  className="col-span-6 h-9 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2.5"
                />
                <input
                  dir="ltr"
                  type="number"
                  min={1}
                  aria-label={dict.workbench.quantity}
                  value={item.qty}
                  onChange={(e) =>
                    setInvItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, qty: Number(e.target.value) || 1 } : x))
                    )
                  }
                  className="col-span-2 h-9 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono tabular-nums"
                />
                <input
                  dir="ltr"
                  type="number"
                  min={0}
                  aria-label={dict.workbench.unitCost}
                  value={item.price}
                  onChange={(e) =>
                    setInvItems((prev) =>
                      prev.map((x) => (x.id === item.id ? { ...x, price: Number(e.target.value) || 0 } : x))
                    )
                  }
                  className="col-span-3 h-9 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono tabular-nums"
                />
                <button
                  type="button"
                  onClick={() => setInvItems((prev) => prev.filter((x) => x.id !== item.id))}
                  aria-label={dict.toolActions.remove}
                  className="col-span-1 flex justify-center text-[var(--text-muted)] hover:text-rose-600 no-print"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-hairline)] pt-4">
            <div className="flex flex-wrap gap-2 no-print">
              <button
                type="button"
                onClick={() =>
                  setInvItems((prev) => [...prev, { id: String(Date.now()), desc: dict.workbench.lineItemDesc, qty: 1, price: 100 }])
                }
                className="inline-flex h-9 items-center gap-1 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>{dict.toolActions.addItem}</span>
              </button>
              <button
                type="button"
                onClick={exportHtmlInvoice}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{dict.toolActions.exportHtml}</span>
              </button>
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>{dict.toolActions.print}</span>
              </button>
            </div>
            <div className="space-y-1 text-end font-mono text-xs tabular-nums">
              <div>
                {dict.workbench.subtotal}: <span className="ltr-isolate">{invCurrency}{subtotal.toFixed(2)}</span>
              </div>
              <div>
                {dict.workbench.taxAmount} ({invTaxPct}%): <span className="ltr-isolate">{invCurrency}{tax.toFixed(2)}</span>
              </div>
              <div className="text-base font-bold text-[var(--text-primary)]">
                {dict.workbench.totalDue}: <span className="ltr-isolate">{invCurrency}{total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'profit-calculator') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.sellingPrice}</label>
            <input
              dir="ltr"
              type="number"
              value={sellPrice}
              onChange={(e) => setSellPrice(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.unitCost}</label>
            <input
              dir="ltr"
              type="number"
              value={unitCost}
              onChange={(e) => setUnitCost(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.quantity}</label>
            <input
              dir="ltr"
              type="number"
              value={qty}
              onChange={(e) => setQty(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.overheadCost}</label>
            <input
              dir="ltr"
              type="number"
              value={overhead}
              onChange={(e) => setOverhead(Number(e.target.value) || 0)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm tabular-nums"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">{dict.workbench.netProfit}</div>
            <div dir="ltr" className={`mt-1 font-mono text-xl font-bold tabular-nums text-start ${profitMetrics.netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}>
              ${profitMetrics.netProfit.toFixed(2)}
            </div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">{dict.workbench.grossMargin}</div>
            <div dir="ltr" className="mt-1 font-mono text-xl font-bold tabular-nums text-start">{profitMetrics.grossMarginPct.toFixed(1)}%</div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">{dict.workbench.markup}</div>
            <div dir="ltr" className="mt-1 font-mono text-xl font-bold tabular-nums text-start">{profitMetrics.markupPct.toFixed(1)}%</div>
          </div>
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
            <div className="text-xs text-[var(--text-muted)]">{dict.workbench.roi}</div>
            <div dir="ltr" className="mt-1 font-mono text-xl font-bold tabular-nums text-start">{profitMetrics.roiPct.toFixed(1)}%</div>
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'business-name-generator') {
    const names = generateBusinessNames(brandKeyword, brandStyle);
    return (
      <div className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="sm:col-span-2">
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.industryKeyword}</label>
            <input
              dir="auto"
              type="text"
              value={brandKeyword}
              onChange={(e) => setBrandKeyword(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.namingStyle}</label>
            <select
              value={brandStyle}
              onChange={(e) => setBrandStyle(e.target.value as 'technical' | 'editorial' | 'minimal')}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            >
              <option value="technical">{dict.workbench.styleTechnical}</option>
              <option value="editorial">{dict.workbench.styleEditorial}</option>
              <option value="minimal">{dict.workbench.styleMinimal}</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {names.map((name) => (
            <div
              key={name}
              className="flex items-center justify-between rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-4 py-3"
            >
              <span dir="auto" className="text-sm font-semibold">{name}</span>
              <CopyButton value={name} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (slug === 'percentage-calculator') {
    const mode1 = (pctA / 100) * pctB;
    const mode2 = pctB !== 0 ? (pctA / pctB) * 100 : 0;
    const mode3 = pctFrom !== 0 ? ((pctTo - pctFrom) / pctFrom) * 100 : 0;

    return (
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div dir="ltr" className="text-xs font-mono font-medium text-[var(--text-secondary)] text-start">X% × Y</div>
          <div dir="ltr" className="flex items-center gap-2">
            <input
              type="number"
              value={pctA}
              onChange={(e) => setPctA(Number(e.target.value) || 0)}
              className="h-9 w-24 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-sm tabular-nums"
            />
            <span className="text-xs font-mono">% ×</span>
            <input
              type="number"
              value={pctB}
              onChange={(e) => setPctB(Number(e.target.value) || 0)}
              className="h-9 w-24 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-sm tabular-nums"
            />
          </div>
          <div dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-primary)] text-start">
            {mode1.toFixed(2)}
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div dir="ltr" className="text-xs font-mono font-medium text-[var(--text-secondary)] text-start">(X / Y) × 100%</div>
          <div dir="ltr" className="font-mono text-xs text-[var(--text-muted)] tabular-nums text-start">
            {pctA} / {pctB}
          </div>
          <div dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-[var(--accent-secondary)] text-start">
            {mode2.toFixed(2)}%
          </div>
        </div>

        <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 space-y-3">
          <div dir="ltr" className="text-xs font-mono font-medium text-[var(--text-secondary)] text-start">Δ% (X₁ → X₂)</div>
          <div dir="ltr" className="flex items-center gap-2">
            <input
              type="number"
              value={pctFrom}
              onChange={(e) => setPctFrom(Number(e.target.value) || 0)}
              className="h-9 w-24 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-sm tabular-nums"
            />
            <span className="text-xs font-mono">→</span>
            <input
              type="number"
              value={pctTo}
              onChange={(e) => setPctTo(Number(e.target.value) || 0)}
              className="h-9 w-24 rounded border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-2 font-mono text-sm tabular-nums"
            />
          </div>
          <div dir="ltr" className="font-mono text-2xl font-bold tabular-nums text-start">
            {mode3 >= 0 ? `+${mode3.toFixed(2)}%` : `${mode3.toFixed(2)}%`}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'password-generator') {
    const refreshPw = (nextOpts = pwOpts) => {
      setPwOpts(nextOpts);
      setPwOut(generateSecurePassword(nextOpts));
    };

    const optionLabels = {
      uppercase: dict.workbench.uppercaseOption,
      lowercase: dict.workbench.lowercaseOption,
      numbers: dict.workbench.numbersOption,
      symbols: dict.workbench.symbolsOption,
    };

    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
          <code dir="ltr" className="font-mono text-base font-semibold break-all select-all text-left">
            {pwOut.password}
          </code>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => refreshPw()}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-3 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{dict.toolActions.generate}</span>
            </button>
            <CopyButton value={pwOut.password} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
          <div>
            <div className="flex justify-between text-xs text-[var(--text-secondary)] mb-1">
              <span>
                {dict.workbench.passwordLength}: {pwOpts.length}
              </span>
              <span className="font-mono tabular-nums text-[var(--accent-secondary)] ltr-isolate">
                {dict.workbench.entropyLabel}: {pwOut.entropyBits}b · {dict.workbench.poolLabel}: {pwOut.poolSize}
              </span>
            </div>
            <input
              type="range"
              min={8}
              max={64}
              value={pwOpts.length}
              onChange={(e) => refreshPw({ ...pwOpts, length: Number(e.target.value) })}
              className="w-full accent-[var(--accent-primary)]"
            />
          </div>
          <div className="flex flex-wrap gap-3 text-xs">
            {(['uppercase', 'lowercase', 'numbers', 'symbols'] as const).map((k) => (
              <label key={k} className="inline-flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={pwOpts[k]}
                  onChange={(e) => refreshPw({ ...pwOpts, [k]: e.target.checked })}
                  className="accent-[var(--accent-primary)]"
                />
                <span>{optionLabels[k]}</span>
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'word-counter') {
    const metrics = analyzeWordMetrics(wordText);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setWordText(
                  'XELVIRO unites 50 browser-local instruments in one workspace. Every text analyzer, formatter, and converter executes locally on your device without server storage.'
                )
              }
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.sample}
            </button>
            <button
              type="button"
              onClick={() => setWordText('')}
              className="h-9 rounded-lg border border-[var(--border-hairline)] px-3 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              {dict.toolActions.clear}
            </button>
          </div>
          <CopyButton value={wordText} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
        </div>

        <textarea
          dir="auto"
          rows={9}
          value={wordText}
          onChange={(e) => setWordText(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5 text-sm leading-relaxed text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: dict.workbench.wordCountWords, val: metrics.words },
            { label: dict.toolActions.characters, val: metrics.charsWithSpaces },
            { label: dict.workbench.wordCountSentences, val: metrics.sentences },
            { label: dict.workbench.wordCountParagraphs, val: metrics.paragraphs },
            { label: dict.toolActions.lines, val: metrics.lines },
            { label: dict.workbench.wordCountReadTime, val: `${metrics.readingMinutes} min` },
          ].map((stat) => (
            <div key={stat.label} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3.5">
              <div className="text-xs text-[var(--text-muted)] truncate">{stat.label}</div>
              <div dir="ltr" className="mt-1 font-mono text-xl font-bold tabular-nums text-[var(--text-primary)] text-start">
                {stat.val}
              </div>
            </div>
          ))}
        </div>

        {metrics.topKeywords.length > 0 ? (
          <div className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 flex flex-wrap items-center gap-4 text-xs">
            {metrics.topKeywords.map((kw) => (
              <span key={kw.word} className="font-mono text-[var(--text-secondary)]">
                <strong className="text-[var(--text-primary)]">{kw.word}</strong> × {kw.count}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    );
  }

  if (slug === 'date-time-converter') {
    const converted = convertDateTimestamp(dateInput, dateUnit);
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-3">
          <input
            dir="ltr"
            type="text"
            value={dateInput}
            onChange={(e) => setDateInput(e.target.value)}
            placeholder="1763640000 or 2026-11-20T12:00:00Z"
            className="h-10 flex-1 min-w-[240px] rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 font-mono text-sm text-left"
          />
          <select
            value={dateUnit}
            onChange={(e) => setDateUnit(e.target.value as 'auto' | 's' | 'ms')}
            className="h-10 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-xs font-medium"
          >
            <option value="auto">Auto</option>
            <option value="s">Seconds (s)</option>
            <option value="ms">Milliseconds (ms)</option>
          </select>
          <button
            type="button"
            onClick={() => setDateInput(new Date().toISOString())}
            className="h-10 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white whitespace-nowrap"
          >
            {dict.workbench.nowButtonLabel}
          </button>
        </div>

        {converted.ok ? (
          <div className="space-y-4">
            <div className="divide-y divide-[var(--border-hairline)] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
              {[
                { label: `${dict.workbench.unixTimestampLabel} (s)`, val: String(converted.unixSeconds) },
                { label: `${dict.workbench.unixTimestampLabel} (ms)`, val: String(converted.unixMs) },
                { label: dict.workbench.isoDateLabel, val: converted.iso },
                { label: dict.workbench.utcDateLabel, val: converted.utc },
                { label: dict.workbench.localDateLabel, val: converted.local },
              ].map((row) => (
                <div key={row.label} className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
                  <span className="text-xs font-medium text-[var(--text-muted)]">{row.label}</span>
                  <div className="flex items-center gap-3">
                    <code dir="ltr" className="font-mono text-xs sm:text-sm font-semibold text-[var(--text-primary)]">
                      {row.val}
                    </code>
                    <CopyButton value={row.val} label={dict.toolActions.copy} copiedLabel={dict.toolActions.copied} />
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {converted.zones.map((z) => (
                <div key={z.zone} className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3">
                  <div className="text-[11px] font-medium text-[var(--text-muted)] truncate">{z.zone}</div>
                  <div dir="ltr" className="mt-1 font-mono text-xs font-semibold tabular-nums text-[var(--text-primary)]">
                    {z.formatted}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-lg border border-rose-300 dark:border-rose-800 bg-rose-50/50 dark:bg-rose-950/20 p-4 text-xs font-mono text-rose-700 dark:text-rose-300">
            {converted.error}
          </div>
        )}
      </div>
    );
  }

  // CV Builder
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <div className="space-y-3 no-print">
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.fullName}</label>
          <input
            dir="auto"
            type="text"
            value={cvName}
            onChange={(e) => setCvName(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.professionalTitle}</label>
            <input
              dir="auto"
              type="text"
              value={cvRole}
              onChange={(e) => setCvRole(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.locationLabel}</label>
            <input
              dir="auto"
              type="text"
              value={cvLocation}
              onChange={(e) => setCvLocation(e.target.value)}
              className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
            />
          </div>
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.auth.emailLabel}</label>
          <input
            dir="ltr"
            type="email"
            value={cvEmail}
            onChange={(e) => setCvEmail(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm text-left"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.summaryLabel}</label>
          <textarea
            dir="auto"
            rows={3}
            value={cvSummary}
            onChange={(e) => setCvSummary(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-sm"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.experienceLabel}</label>
          <textarea
            dir="auto"
            rows={4}
            value={cvExperience}
            onChange={(e) => setCvExperience(e.target.value)}
            className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-3 text-xs font-mono"
          />
        </div>
        <div>
          <label className="block text-xs text-[var(--text-muted)] mb-1">{dict.workbench.skillsLabel}</label>
          <input
            dir="auto"
            type="text"
            value={cvSkills}
            onChange={(e) => setCvSkills(e.target.value)}
            className="h-10 w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 text-sm"
          />
        </div>
        <button
          type="button"
          onClick={() => window.print()}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-semibold text-white"
        >
          <Printer className="h-3.5 w-3.5" />
          <span>{dict.toolActions.print}</span>
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-white text-zinc-900 p-6 space-y-4">
        <div className="border-b border-zinc-200 pb-3">
          <h2 dir="auto" className="text-xl font-bold">{cvName}</h2>
          <p className="text-sm text-zinc-600">
            <span dir="auto">{cvRole}</span> · <span dir="auto">{cvLocation}</span> · <span dir="ltr">{cvEmail}</span>
          </p>
        </div>
        <div className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{dict.workbench.summaryLabel}</h3>
          <p dir="auto" className="text-sm leading-relaxed">{cvSummary}</p>
        </div>
        <div className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{dict.workbench.experienceLabel}</h3>
          <pre dir="auto" className="text-xs leading-relaxed whitespace-pre-wrap font-sans">{cvExperience}</pre>
        </div>
        <div className="space-y-1">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">{dict.workbench.skillsLabel}</h3>
          <p dir="auto" className="text-sm">{cvSkills}</p>
        </div>
      </div>
    </div>
  );
}
