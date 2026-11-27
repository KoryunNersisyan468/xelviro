# Architecture — Xelviro

## 1. Architectural Separation

Xelviro strictly separates pure business logic, server persistence/auth, AI provider routing, and React UI components:

- `lib/i18n/`: Typed translation dictionaries (`en.ts`, `ru.ts`, `hy.ts`, `es.ts`, `zh-CN.ts`, `hi.ts`, `ar.ts`, `fr.ts`), locale/RTL metadata (`LOCALE_META`), query-preserving `switchLocalePath()`, and `buildAlternates()`.
- `lib/tools/`:
  - `categories.ts`, `registry/`, and `guides/`: Typed 8-language catalog of 35 tools across 5 categories, split cleanly by domain.
  - `engines/`: Pure TypeScript computational engines (`developer.ts`, `business.ts`, `education.ts`, `design.ts`) with zero DOM coupling so they execute identically in Vitest and browser tabs.
  - `components/tools/ToolRenderer.tsx`: Uses `next/dynamic` to lazy-load each category workbench independently.
- `lib/ai/`:
  - `modules.ts`: Structured system instructions and 8-language prompts/placeholders for all 8 AI Studio modules.
  - `provider.ts`: Server-only `AIProvider` interface (`GeminiServerProvider` using `@google/genai` `gemini-4-hydrogen`), isolated behind API routes so alternative server providers can be swapped cleanly.
- `lib/server/`:
  - `security.ts`: Node `crypto.scryptSync` password hashing, `timingSafeEqual` verification, HMAC-SHA256 signed session tokens, CSRF origin validation, and sliding-window rate limiting.
  - `store.ts`: Atomic JSON persistence (`data/toolbox-store.json`) with write-mutex serialization and automatic legacy record backfill (`resolveCategoryName`, `resolveAnnouncementTitle`, `backfillBlogPost`), paired with `supabase/migrations/001_initial_schema.sql`.
  - `auth.ts`: Server-side cookie verification and `requireAdminUser()` authorization guards.

## 2. Execution Boundaries

- **Browser-Local Tools**: All 35 core utilities process inputs exclusively inside browser memory via Web APIs, HTML5 Canvas, `qrcode`, and `crypto.getRandomValues`. Payloads are never transmitted to backend endpoints.
- **Server-Side AI Routing**: Client components post to `/api/ai/generate`, which validates payloads with Zod, enforces max character bounds and rate limits, invokes Gemini server-side using `process.env.GEMINI_API_KEY`, and logs non-sensitive telemetry (`moduleSlug`, `model`, `locale`, `promptChars`, `status`).

## 3. Internationalization, RTL & SEO

- All user-facing routes live under `app/[locale]/...` (`en`, `ru`, `hy`, `es`, `zh-CN`, `hi`, `ar`, `fr`), with root `/` respecting the `NEXT_LOCALE` cookie and falling back to `/en`.
- `ar` renders `dir="rtl"` via root pre-paint script, `LocaleSync`, and `[locale]/layout.tsx`, with CSS logical layout rules and `dir="ltr"` isolation for code/math tokens.
- `app/sitemap.ts` generates localized entries for every tool, AI module, category, blog post, and static page across all 8 locales.
- `app/[locale]/tools/[slug]/page.tsx` and `app/layout.tsx` embed Schema.org JSON-LD (`SoftwareApplication` / `WebApplication` / `FAQPage`) and complete `hreflang` alternates (`en`, `ru`, `hy`, `es`, `zh-Hans`, `hi`, `ar`, `fr`, `x-default`).
