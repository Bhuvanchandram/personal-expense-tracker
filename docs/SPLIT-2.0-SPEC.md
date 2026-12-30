# Orvyn — Split 2.0 Product & Engineering Specification

**Status:** Approved requirements baseline; implementation is staged.
**Product:** Orvyn
**Tagline:** Own Every Rupee.
**Platform:** React Native / Expo, Android-first.
**Persistence:** Local SQLite with the user's own Supabase project for account-scoped sync. No public settlement pages, hosted reports, third-party file storage or public URLs.

## 1. Product model

Split 2.0 is an organiser-managed group expense ledger. One organiser owns the event and enters expenses and repayments for all participants. Participants are names only; they do not need Orvyn accounts, contact details or app access.

## 2. Event setup and lifecycle

- Event title is required; start and end dates are optional.
- Organiser manually enters participant names.
- Currency is selected at event creation (INR default; supported currency list follows app currency support).
- Currency locks after the first expense is recorded.
- Event-specific custom expense categories are supported alongside predefined categories.
- Event sections: Active, Completed, Settled and Archived.
- Organiser can close and reopen an event. Reopen and subsequent changes are audited.
- Event deletion is permanent after explicit confirmation.
- A participant with recorded financial activity or an outstanding balance cannot be deleted; they may be marked inactive while their financial history remains.

## 3. Expenses

Each expense requires title, amount, payer, date, category and the participants sharing it. Notes and receipt image are optional.

- Payer and beneficiaries are independent; payer may be excluded from the split.
- Methods: equal, unequal/custom shares, exact amounts and percentages.
- Amounts are stored as integer minor units (paise/cents). Allocations must sum exactly to the expense total.
- Allow dates outside event dates with a warning.
- Expenses update balances immediately when saved.
- Support recurring expenses (daily, weekly, monthly and custom cadence) with independent occurrence editing.
- Support reusable participant templates and reusable split presets.
- Expense edits/deletes retain before/after audit details and timestamps.
- Receipt attachments are retained for 30 days after upload, then removed; expense and financial records remain.

## 4. Ledger and settlements

- Per participant: total paid, total share, net balance, amount to pay/receive and settlement status.
- Show original debt details and an automatically simplified settlement plan.
- Record full or partial repayments as amount-only entries; organiser explicitly confirms each repayment before it reduces outstanding balances.
- Settlement algorithm operates on integer minor units and must conserve the total balance.
- Keep settlement history and audit events.
- Reopening a settled event is an explicit organiser action.

## 5. Outputs and sharing

- Generate a polished settlement image, a formula-driven Excel workbook and a shareable text summary.
- Workbook sheets: Summary, All Expenses, Split Details, Original Debts, Settlements and Final Settlement.
- Share files through Android's native share sheet. Generate and store files locally.
- Do not embed public website or APK URLs. Include Orvyn branding and tagline in generated outputs.
- Image uses dark charcoal with electric blue/violet brand accents and legible positive/negative balance indicators.

## 6. Offline and sync

- Local-first writes are queued for sync when connectivity returns.
- Surface pending, synced and failed sync status.
- Conflicts are detected; organiser reviews both versions before choosing.
- Supabase sync is limited to the user's own configured Supabase project and authenticated account.
- No central shared Orvyn database. Participant access and public links are out of scope.
- Backups use JSON for event data and support restore. Binary receipt files require a separate local attachment bundle/export strategy; JSON must not pretend to contain binary files.

## 7. Branding and dashboard

- Product name: Orvyn.
- Tagline: Own Every Rupee.
- Dark charcoal, electric blue and violet identity; geometric O monogram.
- Branded splash screen, launcher icon, in-app identity and report headers.
- Add an Android home-screen widget showing current-month expense total and transaction count. Widget data is private and reflects the local account.

## 8. Audit and privacy

- Full event activity timeline: event create/close/reopen, participant changes, expense create/edit/delete, receipt lifecycle, repayment record/confirmation, report generation, backup/restore.
- Audit records include timestamp, action, entity identifier and before/after payload where applicable.
- Never store participant contact details.
- No public settlement URLs or hosted report pages.
- Receipt retention expiry must be enforced locally and during sync; cleanup must not remove expense ledger data.

## 9. Testing and acceptance

- Preserve existing expense CRUD, reports, settings, profile, theme, biometric lock, CSV export and existing Split receipt behaviour unless intentionally replaced.
- Unit tests cover allocation methods, paise remainder distribution, payer exclusion, balance conservation, settlement simplification, partial repayment, lifecycle transitions, deletion restrictions, recurrence and audit events.
- Migration tests verify V5 data is preserved and migrations are repeatable.
- Sync tests cover offline queue, retry, duplicate idempotency and conflict resolution.
- UI tests cover event creation, expense entry, edit/delete audit, settlement confirmation and report generation.
- CI must pass typecheck, Jest, lint and Android build before release.
