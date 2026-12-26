# Privacy

Personal Expense Tracker is designed to store expense records locally on the device by default.

## Local data

Expenses, categories, payment-method labels, settings and split records are stored in the app's SQLite database on the device. The app does not ask for card numbers, CVVs, PINs or bank passwords.

## Optional Supabase backup

Cloud backup is optional. A user supplies the URL and anon/publishable key for a Supabase project they own, then signs in to an account in that project. The app sends a JSON snapshot directly to that project over HTTPS. The supplied SQL enables Row Level Security so each authenticated user can access only the backup row whose user_id matches their Supabase Auth ID. The app does not use a developer-owned central database or a service-role key.

The user is responsible for the security, region, retention and access settings of their Supabase project. Backup is manual. Restoring a backup replaces the current local data; export a CSV before restoring.

## Sharing split summaries

When a user chooses Share, the Android share sheet receives the split names and amounts plus the configured app website and APK release links. The user chooses the destination app (for example WhatsApp). The app does not automatically message contacts.

## Permissions and credentials

Supabase project settings are stored using Android secure storage. The Supabase account password is used for the authentication request and is not persisted by the app. Never enter a service-role key into the app.

## Contact

For privacy or security questions, open an issue in the project's GitHub repository.
