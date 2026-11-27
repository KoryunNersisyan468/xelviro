# Localization & RTL Architecture Guide — Xelviro

Xelviro supports **8 languages** with full UI, tool registry, guide, blog, legal, and SEO parity.

## 1. Supported Locales (`lib/i18n/config.ts`)

| Code | Native Name | `dir` | `hrefLang` | OpenGraph |
| --- | --- | --- | --- | --- |
| `en` (default) | English | `ltr` | `en` | `en_US` |
| `ru` | Русский | `ltr` | `ru` | `ru_RU` |
| `hy` | Հայերեն | `ltr` | `hy` | `hy_AM` |
| `es` | Español | `ltr` | `es` | `es_ES` |
| `zh-CN` | 简体中文 | `ltr` | `zh-Hans` | `zh_CN` |
| `hi` | हिन्दी | `ltr` | `hi` | `hi_IN` |
| `ar` | العربية | `rtl` | `ar` | `ar_SA` |
| `fr` | Français | `ltr` | `fr` | `fr_FR` |

## 2. Dictionary Structure & Translation Coverage
- `lib/i18n/types.ts` enforces strict compile-time completeness across all 8 dictionary files in `lib/i18n/dictionaries/`.
- Domain registries typed over `Record<Locale, string>` guarantee full coverage for:
  - 35 local tools (`lib/tools/registry/`) and 35 tool guides (`lib/tools/guides/`)
  - 5 categories (`lib/tools/categories.ts`)
  - 8 AI Studio modules (`lib/ai/modules.ts`)
  - 9 blog articles (`lib/blog/`)
  - 6 AdSense placement descriptions (`lib/advertising/config.ts`)
- Automated unit tests (`tests/tools.test.ts`, `tests/adsense.test.ts`) verify non-empty translations across every locale for dictionaries, tools, guides, AI modules, categories, and blog posts.

## 3. RTL (Arabic) Layout Conventions
- `app/[locale]/layout.tsx` sets `dir={LOCALE_META[locale].dir}` on the locale root container, and `LocaleSync` + the root bootstrap script synchronize `<html lang="..." dir="...">`.
- Interactive layout components use CSS logical utilities (`text-start`, `text-end`, `ps-*`, `pe-*`, `start-*`, `end-*`).
- Directional UI icons (`ArrowRight`, `ArrowLeft`, `ArrowUpRight`, `ChevronRight`) apply `rtl:rotate-180` or `rtl:-scale-x-100`.
- Code snippets, JSON, Regex patterns, JWT strings, URLs, emails, and mathematical formulas apply `dir="ltr"` / `.ltr-isolate` so syntax tokens never mirror or scramble in RTL mode.

## 4. Locale Switching & SEO Alternates
- `switchLocalePath(pathname, targetLocale, search?)` preserves nested routes and query parameters when switching between any of the 8 locales.
- `LanguageSwitcher` sets the `NEXT_LOCALE` cookie and persists `preferredLocale` via `PATCH /api/auth/me` when signed in.
- `buildAlternates()` outputs self-referencing `canonical` URLs and all 8 `hreflang` tags (mapping `zh-CN` -> `zh-Hans`) plus `x-default` (`en`).
- `app/sitemap.ts` emits localized entries for all 8 locales dynamically.
