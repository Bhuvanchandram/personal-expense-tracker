# V6 Split 2.0 — Implementation and test status

**Product:** Orvyn  
**Branch:** `v6-split2-settlement-engine`  
**Latest code commit recorded for this status:** `97c4a63260d8a7bce6e408d7f051b2e9741e4652`  
**Release channel:** Signed Android APK through GitHub Actions; no Google Play submission is required.

## Implemented in this branch

### Calculation and ledger

- Split calculations use integer minor units (paise/cents).
- Equal allocation handles remainder distribution deterministically.
- Custom/exact amount and percentage allocation functions are available.
- Payer and beneficiaries are selected independently; payer exclusion is supported.
- Ledger balances account for confirmed full and partial repayments.
- Repayment validation rejects invalid participants, self-repayments, wrong-direction payments and overpayments.

### Persistence and event UI

- Additive SQLite tables cover events, participants, categories, expenses, allocations, settlements, receipts and audit records.
- Event list/create and event detail flows are present.
- Expense entry supports equal, custom, exact and percentage allocation modes.
- Participant balances and suggested settlements are displayed.
- Repayments can be recorded with payer, receiver, amount, method and optional notes.
- Repayment history is displayed with participant names and payment metadata.
- Settlement writes and associated audit records are transactional.

## Verification record

The maintainer reported the following checks passing during the V6 work:

| Check | Reported result |
|---|---:|
| Real SQLite integration tests | 3 passed |
| Full Jest suite | 4 suites, 22 tests passed |
| TypeScript typecheck | Passed after the Row layout fix |
| ESLint | Passed with zero warnings |

The latest UI compatibility fix is commit `97c4a63260d8a7bce6e408d7f051b2e9741e4652`. The fix replaced unsupported `Row justify` props with supported style-based layout.

**Important:** These are reported local verification results. They are not a claim that every Android device flow or every requirement in the Split 2.0 specification has been tested. Confirm the GitHub Actions run for the exact release tag and perform physical-device installation and upgrade testing before calling a build release-ready.

## Release workflow

Workflow: `.github/workflows/android-build.yml`

- Manual trigger: GitHub Actions `workflow_dispatch`.
- Tag trigger: push a tag matching `v*`.
- Output: signed `app-release.apk`.
- APK signature is checked with Android `apksigner`.
- Every run uploads a workflow artifact with 30-day retention.
- Tag-triggered runs also create a GitHub Release and attach the APK.

Required Actions secrets:

- `ANDROID_UPLOAD_KEYSTORE_BASE64`
- `ANDROID_UPLOAD_STORE_PASSWORD`
- `ANDROID_UPLOAD_KEY_ALIAS`
- `ANDROID_UPLOAD_KEY_PASSWORD`

A tag is immutable release identity in normal practice: it builds the commit the tag points to, not whatever happens to be at the branch head later. Use a new tag for each new candidate. The pre-existing `v1.0.0-rc.7` tag points to an older commit (`bf3475b4a97908bae1ffc767bef3b07efdc054ed`), not the V6 head above. Do not force-move it. Use a new tag such as `v1.0.0-rc.8` for the latest branch commit after confirming the tag does not already exist.

## Not yet claimed complete

The broader Split 2.0 specification includes further work such as the complete six-sheet Excel workbook, final branded settlement image, full event lifecycle/audit coverage, recurring expenses, reusable templates, complete offline sync/conflict handling, receipt retention enforcement, Android widget, comprehensive UI/E2E/accessibility testing and full physical-device upgrade testing. Track these in [ROADMAP.md](ROADMAP.md).
