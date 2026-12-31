# Coding Standards

Conventions for **Orvyn (Personal Expense Tracker)**, used by contributors and the `code-review` skill. Tooling-enforced rules (TypeScript strict mode, ESLint `eslint-config-expo`, Prettier `.prettierrc`) are omitted here.

## Architecture & Module Boundaries

- Keep pure business logic (money parsing/formatting, split allocation, balance calculation, settlement simplification, CSV formatting) in `src/lib/` free of React Native UI dependencies so Jest tests run fast without native mocks.
- Route all SQLite queries through `src/lib/db.ts` and `src/lib/split*.ts`; schema creation and additive migrations live exclusively in `src/database/schema.ts`.
- Keep shared themed UI primitives in `src/components/ui.tsx`. Always pull colors from `useAppTheme()` rather than hardcoding theme-dependent colors (exceptions: static light receipt card meant for PNG export in `app/split.tsx` and brand-colored payment marks).
- Use the `@/*` path alias for imports from `src/`.

## Data Integrity & Security

- Represent monetary amounts as integer minor units (`*_minor`), validated as safe integers (`Number.isSafeInteger`).
- Any schema change in `src/database/schema.ts` must be additive and safe for existing `expenses-v1.db` databases on upgrade.
- Use parameterized SQLite queries (`?` placeholders); never interpolate user input into SQL strings.
- Store Supabase URL and anon/publishable key only in `expo-secure-store`. Never log or persist passwords or service-role keys.
- Never store full card numbers, CVV, PINs, expiry dates, or banking credentials.

## Bundle Size & Dependencies

- Import vector icons from their specific subfamily entrypoint (`import Ionicons from '@expo/vector-icons/Ionicons'`), not the barrel package `@expo/vector-icons`.
- Do not add icon/asset mega-packages (like `simple-icons`) for a handful of static glyphs; inline minimal SVG path data instead.
- Check whether an Expo SDK or native library is actually needed before adding it to `dependencies`. Keep dev-only tools out of production `dependencies`.
- Because `android/` is committed (non-CNG), document any native change needed in both `app.json` and `android/`.

## Testing

- Write focused unit tests (`*.test.ts`) for any new financial math, allocation logic, parsing, formatting, or pure data transformation.
- Never claim checks or device tests passed without executing them; clearly separate verified checks from unverified physical-device checks.

## Git & Commits

- Never commit personal transaction data, `.db` files, CSV exports, `.keystore` files, or credentials.
- Run `npm run typecheck`, `npm run lint`, and `npm test` before submitting changes.
