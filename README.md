# Personal Expense Tracker — V4 beta

A local-first Android expense tracker built with React Native, TypeScript, Expo SDK 54 and SQLite. This V4 beta builds on the V3 project while preserving its local database.

## V4 additions

- **Payment hierarchy and marks:** UPI, Cash, Debit Card and Credit Card are clearly shown as parent groups. UPI apps and saved card nicknames appear as sub-options. Google Pay, PhonePe and Paytm marks are bundled as local SVG paths from Simple Icons, so they render offline; BHIM and payment-group marks are locally drawn. These are identification marks only, not payment integrations or official transaction buttons.
- **Profile and attribution:** expanded illustrated profile choices and a clickable “Developed by Bhuvanchandra M” credit linking to the developer's GitHub profile.
- **Split a bill (beta):** equal, custom-amount and percentage allocation; multiple participants; add/remove friends; category selection; shareable summary. Only the user's share is inserted into the ordinary `transactions` table. Friends' shares are stored separately and excluded from personal expense totals and reports.
- **Share promotion:** The split preview is rendered to a PNG receipt and shared with an image plus a caption containing `Split sorted by Personal Expense Tracker`, the app website and APK release links. The user chooses WhatsApp or another sharing destination; no messages are sent automatically. This uses native modules, so use an installed development/preview build rather than Expo Go. `react-native-svg` renders the bundled brand paths.
- **Personal Supabase backup:** each user supplies their own Supabase project URL, anon/publishable key and Auth account. Backups go directly to that project. No developer-operated central financial database or service-role key is used.
- **GitHub Pages starter:** website files and deployment workflow included.
- **Open-source preparation:** MIT licence, privacy notice, security/contribution docs and release checklist.

## Start the app

Use Node.js 22 and npm. From the project folder:

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo-doctor
npx expo run:android
```

For a standalone Android preview APK, run `npm run build:apk` after configuring EAS. For local native compilation, run `npx expo run:android` after Android Studio and the Android SDK are configured. Do not scan this build with Expo Go: the PNG share flow requires the native modules to be compiled into the app.

The image-sharing feature uses native modules (`react-native-view-shot`, `react-native-share` and `react-native-svg`). Expo Go does not include all of these modules. Build and install the Android APK before testing image sharing:

## Split a bill

Open Home → Split a bill (beta), or Profile → Split a bill. Choose a category, enter the total and select:

- **Equally:** the bill is divided as evenly as possible; any leftover minor currency units are assigned to your share.
- **By amount:** enter each participant's amount. The total must match the bill exactly.
- **By percentage:** enter participant percentages totalling 100%.

The app saves one ordinary expense for your own share only. The split's full amount and each participant's share remain in separate split tables. The share action captures the receipt preview as a PNG and opens Android's native share sheet with the image and caption; choose WhatsApp if desired.

## Supabase: use your own project

1. Create a Supabase project that you control.
2. Open its SQL Editor and run `supabase/setup.sql`.
3. In the app, open Profile → Cloud backup.
4. Enter the project URL and anon/publishable key. Never use a service-role key.
5. Create a Supabase Auth account from the app; confirm the email if required.
6. Enter your account credentials and choose **Back up to my Supabase**.

Backup is a manual full snapshot, not continuous background sync. Restore replaces the local data on the device. Export a CSV before restoring. This first version does not merge concurrent changes from multiple devices or resolve conflicts; test with non-sensitive sample data first. RLS restricts the backup row to the authenticated user's `auth.uid()`.

## Website and APK links

`src/config.ts` contains the public website and latest APK release URLs. They currently assume this proposed repository slug:

- `https://bhuvanchandram.github.io/personal-expense-tracker/`
- `https://github.com/Bhuvanchandram/personal-expense-tracker/releases/latest`

These are proposed paths, not verified live destinations. Create the public repository, enable GitHub Pages using Actions, publish an APK release, and update `src/config.ts` if the repository name differs before sharing summaries with friends.

To build an Android preview APK, configure an Expo/EAS account and run:

```bash
npm run build:apk
```

Upload the resulting APK to the repository's GitHub Releases page. The share summary links to the latest release.

## Data preservation

V4 keeps the existing database filename `expenses-v1.db`. Its migration adds only `split_expenses` and `split_participants` tables and indexes. It does not drop or recreate existing transactions, categories, payment methods or settings. Keep a V3 backup and export CSV before installing any beta build.

## Legal and privacy

The project uses the MIT licence. Brand marks are included for identification only; the respective brands retain their trademarks. Review each provider's brand requirements before public distribution. Google Pay's published guidance says to use its supplied logo/mark unmodified and notes approval requirements for production usage: https://developers.google.com/pay/india/api/android/brand-guidelines. Simple Icons usage and legal guidance: https://www.npmjs.com/package/simple-icons. See `LICENSE`, `PRIVACY.md`, `SECURITY.md` and `OPEN_SOURCE_RELEASE_CHECKLIST.md`. Third-party dependency licence inventory and final icon/brand asset review must be completed before public release. Google Pay, PhonePe, Paytm and other brand names/logos belong to their respective owners.

## Verification status

This is a development beta, not a production-certified release. In the generation environment, 26 TypeScript/TSX files passed syntax transpilation and an SQLite simulation confirmed that an existing V3 transaction survives the additive V4 schema migration. `npm install` timed out, so full TypeScript typecheck, ESLint, Jest, Expo Doctor, Android runtime, Supabase RLS isolation and device-level split/WhatsApp tests have not been certified here. Run all checks on your Mac before installing.
