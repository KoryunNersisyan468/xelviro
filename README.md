# Xelviro — Digital Instrument Laboratory

**Powerful digital tools. One intelligent workspace.**

Xelviro is a multilingual SaaS platform combining **35 browser-local utility instruments** and **8 server-validated AI Studio modules** across **8 languages**: **English (`en`)**, **Russian (`ru`)**, **Armenian (`hy`)**, **Spanish (`es`)**, **Simplified Chinese (`zh-CN`)**, **Hindi (`hi`)**, **Arabic (`ar`, full RTL)**, and **French (`fr`)**.

## Core Capabilities

- **35 Browser-Local Instruments** across 5 disciplines:
  - **Developer (10)**: JSON Formatter, JSON Validator, JSON Minifier, Base64 Encoder/Decoder, JWT Decoder, UUID v4/v7 Generator, Regex Tester, HTML Formatter, CSS Formatter, JavaScript Formatter.
  - **Social Media (6)**: YouTube Title Generator, YouTube Description Generator, Instagram Bio Generator, Unicode Hashtag Generator, TikTok Caption Generator, Social Media Content Calendar (CSV export).
  - **Image & Design (7)**: Image Compressor, Image Resizer, Image Format Converter, Color Palette Generator (WCAG contrast), Gradient Generator, Favicon Generator, Sanitized SVG Previewer.
  - **Business (7)**: QR Code Generator (SVG/PNG), Invoice Generator (9 currencies + print/HTML export), Profit Calculator, Business Name Generator, Percentage Calculator, Web Crypto Password Generator, CV Builder.
  - **Education & Math (5)**: Safe Scientific Calculator (recursive-descent parser), Unit Converter, Physics Calculator, Math Practice Generator (3 difficulty tiers), Study Planner with Pomodoro timer.
- **8 Server-Side AI Studio Modules** powered by `@google/genai` (`gemini-4-hydrogen`) behind Zod validation, input size limits, per-user/IP sliding-window rate limiting, session history, and `.txt`/`.md` exports.
- **8-Language Localization + Arabic RTL**: Native `/[locale]/...` routing, centralized typed dictionaries (`lib/i18n/dictionaries/`), full Arabic `dir="rtl"` layout, `hreflang` alternates (`zh-Hans`, `ar`, `x-default`), and dynamic XML sitemap.
- **Dual-Theme Design System**: Warm off-white / charcoal light theme and deep obsidian / graphite dark theme with electric orange and steel blue accents.
- **Accounts, AdSense Readiness & Admin Console**: Salted `scrypt` password hashing, HMAC-signed `HttpOnly` sessions, saved tools, usage history, consent-gated Google AdSense integration + Consent Mode v2, legal/policy pages, and server-verified Admin Console.

## Quick Start

```bash
cp .env.example .env.local
npm install
npm run dev
```

Open `http://localhost:3000/en`.

## Verification Commands

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Additional documentation: `PROJECT_AUDIT.md`, `OPTIMIZATION_REPORT.md`, `LOCALIZATION_GUIDE.md`, `ARCHITECTURE.md`, `SECURITY.md`, `DEPLOYMENT.md`, `ADSENSE_READINESS.md`.
