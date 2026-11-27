# Contributing to Xelviro

## Engineering Standards

1. **Strict TypeScript**: Do not use `any`, `@ts-ignore`, or suppress ESLint rules to bypass compiler errors.
2. **Logic Separation**: Place pure calculations and parsers under `lib/tools/engines/` with accompanying unit tests in `tests/`.
3. **Full Multilingual Support**: Every new UI label, tool entry, or article must include native **English (`en`)**, **Russian (`ru`)**, and **Armenian (`hy`)** copy in `lib/i18n/dictionaries/` or the tool registry.
4. **Local-First Privacy**: Browser utilities must execute client-side without transmitting user payloads to external APIs.
5. **Verification**: Run `npm run typecheck && npm run lint && npm test && npm run build` before submitting a pull request.
