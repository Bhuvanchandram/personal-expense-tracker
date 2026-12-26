# Security and limitations

- SQLite database in this build is not encrypted at rest.
- App lock is not implemented; do not rely on this build to protect access from someone who can unlock the device.
- Supabase sync is deliberately absent. Do not paste service-role keys or dashboard passwords into a mobile app.
- Payment methods store display labels and type only. Never store full card numbers, CVV, PINs, expiry dates or banking passwords.
- CSV export contains financial information; share it only with trusted destinations.
- Local data can be lost if the app is uninstalled or device storage is cleared. Export a CSV backup before destructive actions.
- No external analytics or advertising SDKs are configured.
- This project requires a security review and physical-device testing before production use.
