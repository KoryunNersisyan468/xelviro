# Security Policy — Xelviro

## 1. Password & Session Security

- Passwords are hashed using Node.js `crypto.scryptSync` with a unique 16-byte random salt per user and verified with constant-time `crypto.timingSafeEqual`. Plaintext passwords are never stored or logged.
- Sessions use opaque IDs stored in `HttpOnly`, `SameSite=Lax` cookies signed with HMAC-SHA256 (`SESSION_SECRET`).
- Resetting a password immediately revokes all active sessions for that user.

## 2. Authorization & Role Enforcement

- Administrative routes (`app/[locale]/admin/page.tsx` and `/api/admin`) enforce `user.role === 'admin'` strictly on the server via `getCurrentStoredUser()`.
- No default public administrator password exists in the codebase. Admin privileges are assigned only during initial empty-workspace bootstrap or via server-configured `ADMIN_EMAILS` / direct database role updates.

## 3. Input Validation, XSS, and Injection Protection

- All API endpoints validate request bodies with strict **Zod** schemas (including `LOCALES` validation and `ca-pub-\d{16}` AdSense ID checks) and enforce character/size limits (`12,000` characters max on AI prompts).
- SVG previews (`sanitizeSvgMarkup` in `lib/tools/engines/design.ts`) strip `<script>`, `<foreignObject>`, `<iframe>`, `<object>`, `<embed>`, `<meta>`, `<base>`, `<applet>`, quoted and unquoted `on*` inline event attributes, and unsafe `href`/`xlink:href` URIs (`javascript:`, `vbscript:`, non-image `data:`) before rendering.
- Scientific expression evaluation uses a pure recursive-descent parser rather than `eval()` or `new Function()`.
- HTML Invoice export escapes user-supplied fields (`&`, `<`, `>`, `"`, `'`) before building the downloadable HTML document.
- State-changing endpoints validate request `Origin` against the `Host` header.

## 4. API Secret Isolation

- `GEMINI_API_KEY` is accessed exclusively in server-side modules (`lib/ai/provider.ts`) and never bundled or sent to client components.
- Never commit `.env`, `.env.local`, or `data/` files to version control.
