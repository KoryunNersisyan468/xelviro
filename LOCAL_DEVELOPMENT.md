# Xelviro — Local Development Guide (Ubuntu & Windows 11)

_Verified against `package.json`, `next.config.ts`, `.env.example`, and the current runtime._

## 1. Required Software

1. **Node.js**: **v20.x LTS or v22.x LTS** (tested in this workspace on Node `v22.23.2` and npm `10.9.8`; `@types/node` is `^20`).
2. **npm**: v10+ (bundled with Node.js). *(Do not mix `bun` and `npm` lockfiles locally if using npm; `npm install` uses `package.json` cleanly.)*
3. **Git**: For cloning and version control.
4. **Optional**: Supabase CLI (`npx supabase`) if applying PostgreSQL migrations later.

### Installing Node.js
- **Ubuntu (22.04 / 24.04):**
  ```bash
  curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
  sudo apt-get install -y nodejs git
  node -v
  npm -v
  ```
- **Windows 11 (PowerShell):**
  ```powershell
  winget install OpenJS.NodeJS.LTS Git.Git
  # Restart PowerShell, then verify:
  node -v
  npm -v
  ```

---

## 2. Actual `package.json` Scripts

Every script available in `package.json`:

| Script | Exact Command | Purpose |
| :--- | :--- | :--- |
| `npm run dev` | `next dev` | Starts local Next.js development server on port `3000` |
| `npm run build` | `next build` | Builds optimized production bundle (standalone output) |
| `npm run start` | `next start` | Runs the compiled production server on port `3000` |
| `npm run lint` | `eslint .` | Runs ESLint across the repository |
| `npm test` | `vitest run` | Runs all Vitest unit/integration tests (`tests/*.test.ts`) |
| `npm run typecheck` | `tsc --noEmit` | Runs strict TypeScript type-checking |
| `npm run clean` | `next clean` | Cleans `.next` build artifacts |

---

## 3. Step-by-Step Local Setup

### Step 1: Clone & Install Dependencies
```bash
git clone <YOUR_GITHUB_REPO_URL>
cd <REPO_FOLDER>
npm install
```

### Step 2: Configure Local Environment Variables
Copy `.env.example` to `.env.local` (never commit `.env.local`):

- **Ubuntu:**
  ```bash
  cp .env.example .env.local
  ```
- **Windows 11 (PowerShell):**
  ```powershell
  Copy-Item .env.example .env.local
  ```

Edit `.env.local` and set at least:
```env
APP_URL="http://localhost:3000"
SESSION_SECRET="<generate-at-least-32-random-characters>"
GEMINI_API_KEY="<your-gemini-api-key>" # Required only for /api/ai/generate
```
*(You can generate a strong `SESSION_SECRET` with: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)*

### Step 3: Supabase Setup (Not Required Locally Right Now)
- The app currently persists accounts, sessions, saved tools, history, blog posts, contact messages, and admin configs in **`data/toolbox-store.json`**, which is automatically created on first server request if absent.
- No database server or migration command is required to run locally right now.
- If you later migrate `lib/server/store.ts` to Supabase, apply migrations with `npx supabase db push`.

### Step 4: Verify Code Health (Optional Recommended Check)
```bash
npm run typecheck
npm run lint
npm test
```

### Step 5: Run the Development Server
```bash
npm run dev
```
Open in your browser:
- Default root redirect: **`http://localhost:3000`** (redirects to `/en` or your `NEXT_LOCALE` cookie)
- Direct locale URLs:
  - English: `http://localhost:3000/en`
  - Russian: `http://localhost:3000/ru`
  - Armenian: `http://localhost:3000/hy`
  - Spanish: `http://localhost:3000/es`
  - Simplified Chinese: `http://localhost:3000/zh-CN`
  - Hindi: `http://localhost:3000/hi`
  - Arabic (RTL): `http://localhost:3000/ar`
  - French: `http://localhost:3000/fr`

---

## 4. Production Build & Local Production Server

To test the exact production bundle locally:
```bash
npm run build
npm run start
```
Then open `http://localhost:3000/en`.

> **Note:** On local runs (`npm run dev` / `npm run start`), registering the very first user creates an `admin` account stored in `data/toolbox-store.json`, granting access to `http://localhost:3000/en/admin`.
