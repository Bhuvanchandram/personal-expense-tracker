# Changelog

## 3.0.0

- Rebuilt bottom navigation with Home, History, central Add, Reports and Profile.
- Added a dedicated Profile tab.
- Added grouped payment methods and default UPI app options (Google Pay, PhonePe, Paytm, BHIM), Cash, Debit Card and Credit Card.
- Replaced emoji avatar/category/payment marks with icon-based visuals.
- Added native Android calendar and clock pickers for expense date and time.
- Added safe-area top spacing for Android status bars and display cutouts.
- Added detailed category and payment reports with time-period filters and descending totals.
- Added optional biometric app gate using Expo Local Authentication.
- Preserved the V2 SQLite database name and added payment defaults without removing existing data.
- Replaced several technical error messages with plain-language prompts.

## 2.0.0

- V2 onboarding, themes, dashboard and settings.

## 4.0.0-beta

- Added split-bill beta: equal, custom amount and percentage allocation; multiple participants; personal share alone enters transactions; shareable WhatsApp-ready summary.
- Added optional per-user Supabase snapshot backup and restore using Supabase Auth, anon key and RLS.
- Added SQL setup script, GitHub Pages starter site and deployment workflow.
- Added developer attribution and GitHub profile link.
- Added split tables through additive SQLite migration; existing transaction schema is retained.

## V4.0.1 — visual and sharing corrections

- Added clear parent payment group cards and more recognizable locally rendered UPI brand marks.
- Applied active theme colours to split headings, labels, inputs, allocation totals and validation copy.
- Replaced the text-only split summary with a PNG receipt preview and image-plus-caption native share flow.
- Added `react-native-view-shot` and `react-native-share`; image sharing requires a native Android build, not Expo Go.
