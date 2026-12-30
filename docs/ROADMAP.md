# Orvyn development roadmap

**Current active development line:** `v6-split2-settlement-engine`  
**Current focus:** Complete and validate Split 2.0, then prepare a reliable Android APK release.

## Completed or implemented in the current V6 work

- Integer-minor-unit split calculation engine.
- Equal, custom/exact amount and percentage allocation logic.
- Participant selection independent of payer selection.
- Event, participant, category, expense, allocation, settlement and audit persistence tables.
- Event creation/list and event detail flows.
- Participant balance ledger and simplified settlement calculation.
- Full and partial repayment validation and recording.
- Repayment history display.
- Mocked database service tests and real SQLite integration tests.
- Android Release workflow for signed APK builds and GitHub Release publication.

See [V6 implementation and test status](V6-IMPLEMENTATION-AND-TEST-STATUS.md) for the exact scope and verification record. “Implemented” does not imply every item in the full Split 2.0 specification is complete.

## Next priorities

1. **Finish Split 2.0 expense and repayment UX**
   - Test equal, custom, exact and percentage allocations on device.
   - Improve invalid-input feedback and prevent invalid saves.
   - Verify payer-excluded allocations, rounding and zero-value edge cases.
   - Test repayment direction, partial repayments, overpayment rejection and history refresh.

2. **Complete event lifecycle and audit behavior**
   - Validate active, completed, settled and archived transitions.
   - Verify reopen rules, expense edit/delete auditing and participant deletion restrictions.
   - Ensure locked/archived events cannot accept prohibited changes.

3. **Complete reports and exports**
   - Generate and validate the six-sheet Excel workbook: Summary, All Expenses, Split Details, Original Debts, Settlements and Final Settlement.
   - Complete the branded settlement image and shareable text summary.
   - Verify native Android share behavior.

4. **Strengthen persistence and migration confidence**
   - Test upgrades against existing V5 data on a physical Android device.
   - Verify repeatable migrations, rollback behavior and database integrity.
   - Test backup/restore with representative sample data.

5. **Offline sync and privacy**
   - Complete sync queue, retry, idempotency and conflict-resolution workflows for user-owned Supabase projects.
   - Verify row-level security and account isolation.
   - Document receipt retention and cleanup behavior.

6. **Release readiness**
   - Run typecheck, Jest, lint and Expo Doctor.
   - Run Android Release workflow and verify APK signature.
   - Install the APK on a physical device and test fresh install and upgrade paths.
   - Publish release notes and update documentation with actual results.

## Deferred or not yet confirmed

- Recurring expense automation and reusable split presets.
- Complete six-sheet Excel export and final settlement image.
- Full sync conflict resolution and offline queue lifecycle.
- Android home-screen widget.
- Comprehensive end-to-end and accessibility test coverage.
- Final public-release security, licence and device compatibility review.

Do not mark these items complete until implementation and verification evidence exist.
