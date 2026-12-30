# Orvyn — Personal Expense Tracker

**Tagline:** Own Every Rupee.

Orvyn is an Android-first, local-first personal expense tracker built with React Native, TypeScript, Expo and SQLite. It is designed to make everyday expense logging quick while keeping financial data on the user's device by default.

## Current project status

- **Product:** Orvyn (repository history may still use Personal Expense Tracker).
- **Platform:** Android-first.
- **Branch in active development:** `v6-split2-settlement-engine`.
- **Storage:** Local SQLite; optional backup to a Supabase project controlled by the user.
- **Distribution:** Signed Android APK through GitHub Actions and GitHub Releases.
- **Google Play:** Not required for the current distribution workflow.

This branch contains the V6 Split 2.0 settlement-engine work. It is not a declaration that every item in the full product specification is complete. See [Split 2.0 specification](docs/SPLIT-2.0-SPEC.md), [V6 implementation status](docs/V6-IMPLEMENTATION-AND-TEST-STATUS.md) and [roadmap](docs/ROADMAP.md).

## Features

### Personal expense tracking

- Local SQLite-backed expense records.
- Home, history, reports and profile/settings experiences.
- Expense categories and payment-method selection.
- CSV export and user-configured Supabase backup.
- Dark/light appearance support.
- Existing personal expense records remain separate from group expense allocations.

### Split a bill and Split 2.0

The original split flow supports equal, custom-amount and percentage allocation, participant management and a shareable receipt preview.

The V6 Split 2.0 work adds an organiser-managed event ledger, including:

- Events with named participants and event-specific categories.
- Equal, custom/exact amount and percentage allocations.
- Independent payer and beneficiary selection (the payer can be excluded from the split).
- Integer minor-unit (paise/cents) calculations and balance conservation.
- Participant balances and simplified settlement suggestions.
- Full and partial repayment recording with validation.
- Repayment history and audit entries.
- SQLite service and integration coverage.

The Split 2.0 specification also describes further planned capabilities. Do not assume every specified export, receipt, recurrence, sync, widget or audit feature is already shipped; consult the V6 status document.

## Development

Use Node.js 22 and npm. From the repository root:

```bash
npm ci
npm run typecheck
npm test
npm run lint
npx expo-doctor
npx expo start --clear
```

Open the project with a compatible Expo Go version for features supported by Expo Go. Native modules used by some sharing workflows require an installed native build; Expo Go does not contain every native dependency.

For a local native Android build, Android SDK tooling is required. The maintainer's release workflow builds on GitHub-hosted Ubuntu runners, so a local Android SDK is not required to produce the release APK.

## Build and download an Android APK

The repository includes the **Android Release** GitHub Actions workflow at `.github/workflows/android-build.yml`.

The workflow:
1. Runs on manual dispatch or when a tag matching `v*` is pushed.
2. Installs Node.js 22, Java 17 and Android SDK build tools.
3. Restores the upload keystore from GitHub Actions secrets.
4. Verifies the keystore, alias and signing credentials.
5. Builds the release APK and verifies its signature.
6. Uploads the APK as a workflow artifact (30-day retention).
7. For tag-triggered runs, publishes a GitHub Release with the APK attached.

### Trigger a tagged release

First ensure the intended feature branch and commit are checked out and tested. Then create and push a **new, unused** version tag:

```bash
git checkout v6-split2-settlement-engine
git pull --ff-only origin v6-split2-settlement-engine
git log -1 --oneline

# Replace the example tag with a new version not already present.
git tag -a v1.0.0-rc.8 -m "Orvyn Android release candidate"
git push origin v1.0.0-rc.8
```

A tag points to the commit at which it was created. If a tag already exists, do not assume it points to the current branch head. Check it before relying on it; use a new tag for a new build rather than force-moving a published tag.

Monitor the [GitHub Actions runs](https://github.com/Bhuvanchandram/personal-expense-tracker/actions). After a successful tagged build, download the APK from the [GitHub Releases page](https://github.com/Bhuvanchandram/personal-expense-tracker/releases).

### Required GitHub Actions secrets

The Android Release workflow expects these repository secrets:

- `ANDROID_UPLOAD_KEYSTORE_BASE64`
- `ANDROID_UPLOAD_STORE_PASSWORD`
- `ANDROID_UPLOAD_KEY_ALIAS`
- `ANDROID_UPLOAD_KEY_PASSWORD`

Never commit the keystore, passwords or signing credentials to the repository. The workflow deliberately fails if the signing secrets are missing or invalid.

## User-owned Supabase backup

Supabase backup is optional and uses a project and account controlled by the user. Follow the setup instructions in the app and the SQL setup file. Never use a Supabase service-role key in the client application. Review the backup/restore limitations before relying on it as the only copy of important data.

## Privacy and security

- Personal expense data is stored locally by default.
- There is no developer-operated central financial database for ordinary app usage.
- Do not store full card numbers, CVVs, PINs or banking passwords.
- Do not commit personal transaction data or secrets.
- Review [security and limitations](docs/SECURITY_AND_LIMITATIONS.md), the privacy notice and the applicable third-party asset licences before distributing builds.

## Documentation

- [Split 2.0 product and engineering specification](docs/SPLIT-2.0-SPEC.md)
- [V6 implementation and test status](docs/V6-IMPLEMENTATION-AND-TEST-STATUS.md)
- [Roadmap](docs/ROADMAP.md)
- [Security and limitations](docs/SECURITY_AND_LIMITATIONS.md)
- [Project master handoff](docs/PROJECT_MASTER_HANDOFF.txt)

## License

See [LICENSE](LICENSE).
