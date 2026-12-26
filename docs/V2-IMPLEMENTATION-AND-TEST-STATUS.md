# V2 implementation and test status

## Implemented in source

- First-launch onboarding: required first name, optional last name, optional profile icon, currency and theme.
- Existing users with a non-empty first name bypass onboarding.
- Additive settings-column migration for `profile_icon`.
- App-wide System / Light / Dark theme provider.
- Redesigned Home, History, Reports, Settings and Add Expense screens.
- Centre Add Expense action in the custom bottom navigation.
- History search, category filter and sort controls.
- Monthly report navigation, daily spending bars, category distribution and payment breakdown.
- `expo-crypto` UUID generation in schema seeding and database writes.
- Metro web configuration for SQLite WebAssembly and browser isolation headers.

## Preserved

- Expo SDK 54 / React Native / TypeScript / Expo Router.
- SQLite database filename `expenses-v1.db`.
- Existing transactions, categories, payment methods, Quick Add records and settings table.
- Existing local-first data ownership; no developer-hosted database or required registration.

## Not implemented / still pending

- Native date/time picker (the editable ISO date-time field remains).
- Complete daily, yearly and custom-range report selection.
- Encrypted SQLite, app lock and biometric gate.
- Optional user-owned Supabase sync and conflict handling.
- Full Maestro end-to-end suite and release build pipeline validation.
- Full physical Android and browser acceptance testing.

## Verification performed in this build environment

- Parsed/transpiled all 16 non-declaration TypeScript / TSX source files with the globally available TypeScript compiler: no syntax diagnostics. This is not a full typecheck.
- Executed the SQLite schema SQL in Python's SQLite engine: valid.
- Simulated the V1-to-V2 additive migration with an existing profile and expense row: both records remained intact.
- Validated `package.json` and `app.json` as JSON.
- Attempted `npm install --ignore-scripts --no-audit --no-fund`, but dependency installation timed out in this environment. No `node_modules` folder is included.

Full TypeScript typecheck, ESLint, Jest, Expo Doctor, Metro bundling, browser execution and physical-device validation have not been run here. Therefore those checks are not marked as passed.

## First verification on the developer Mac

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo-doctor
```

Then test both targets separately:

```bash
npx expo start --lan
```

Scan with SDK 54-compatible Expo Go on Android. For web:

```bash
npx expo start --web --clear
```

If a check fails, save the full terminal output and fix the source before moving to the next acceptance test.
