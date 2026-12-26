# V4 beta implementation and test status

## Implemented in this archive

- V4 retains the V3 application and database name `expenses-v1.db`.
- Additive SQLite migration creates `split_expenses` and `split_participants`; no V3 expense tables are dropped or recreated.
- Split a bill screen supports equal, custom-amount and percentage allocation, participant add/remove, expense category selection, and summary sharing through the Android share sheet.
- Only the current user's share is inserted into `transactions`. Other participants are stored only in split tables and therefore do not contribute to personal spending totals or reports.
- Share text includes a compact Unicode table, `Split sorted by Personal Expense Tracker`, website URL and latest GitHub release URL. The proposed repository slug is assumed in `src/config.ts`; update the URLs if the final repository name differs. Links will not work until Pages and a release APK are published.
- Profile includes Split a bill and Cloud backup entry points and clickable developer attribution.
- Supabase backup/restore is optional and per-user-project. Auth uses the supplied project's Auth endpoint, the anon/publishable key and user password. The password is not stored. The app stores project URL/key in SecureStore.
- `supabase/setup.sql` creates the backup table and RLS policies. Each authenticated user can access only the row with their own `auth.uid()`.
- GitHub Pages starter site and workflow are included.
- MIT licence copyright attribution updated.

## Important limitations

- Supabase backup is manual full-snapshot backup/restore, not automatic background sync. It does not merge concurrent edits or resolve multi-device conflicts. The latest uploaded snapshot replaces the cloud row.
- Restore replaces local data. The UI warns the user to export CSV first. Test restore with disposable data before using important records.
- The app uses the Supabase anon/publishable key, never a service-role key. Users must create and configure their own Supabase project and run the supplied SQL.
- The share feature opens Android's system share sheet. The user selects WhatsApp or another destination; no message is sent automatically.
- Website and APK links are proposed GitHub paths and remain unverified until the repository, Pages site and APK release exist.
- Dependency license inventory and legal review remain release checklist items.

## Checks performed in the generation environment

- TypeScript/TSX syntax transpile parse: 26 source files, zero syntax diagnostics.
- SQLite schema simulation: V3 transaction preserved after additive V4 migration.
- Split schema simulation: total shares and participant rows accepted.
- `npm install` did not complete in the generation environment (timed out), so full `npm run typecheck`, `npm run lint`, `npm test`, `npx expo-doctor`, native build and Android device tests are not certified here.

Run the following on the development Mac after extracting the archive:

```bash
npm install
npm run typecheck
npm run lint
npm test
npx expo-doctor
```

Then test on a physical Android phone, including V3 upgrade, split calculations, WhatsApp share sheet, Supabase signup/backup/restore, and an exported CSV before restore.


## V4.0.1 follow-up fixes
- Expense payment selector now shows an explicit parent row for UPI and other payment groups, with sub-options below it. Brand marks are drawn locally and work offline. They are illustrative marks pending final review against each provider's official asset/brand-use guidance.
- Split screen text fields, labels, headings, allocation summary and validation state now use the active theme palette.
- Split sharing now captures a receipt preview as PNG and passes the image plus promotional caption to the native share sheet.
- `react-native-view-shot` and `react-native-share` are native modules. Expo Go cannot load these additions; use `npx expo run:android` or an EAS-built APK.
- Re-run typecheck, lint, Jest, Expo Doctor, then test image attachment in WhatsApp on a physical Android device.
