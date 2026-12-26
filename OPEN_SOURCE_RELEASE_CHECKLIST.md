# Open-source release checklist

- [x] MIT license included with copyright attribution to Bhuvanchandra M.
- [x] Developer attribution in the app links to the developer's GitHub profile.
- [x] Contribution, security and code-of-conduct documents included.
- [x] Privacy disclosure and Supabase RLS SQL included.
- [x] GitHub Pages starter site and deployment workflow included.
- [ ] Create the public GitHub repository and confirm the final repository slug.
- [ ] Update `src/config.ts` website and release URLs to the actual public locations.
- [ ] Enable GitHub Pages using GitHub Actions and verify the deployed privacy page.
- [ ] Build and test a signed APK/AAB; publish the APK under GitHub Releases.
- [ ] Verify the share-summary website and APK links on a real phone.
- [ ] Generate a complete third-party dependency licence inventory for the exact lockfile.
- [ ] Review all app icons, fonts and images; keep only original or appropriately licensed assets. Brand names/logos remain trademarks of their respective owners.
- [ ] Publish a support/security contact and a clear versioning/release policy.
- [ ] Run a clean install, V3-to-V4 upgrade, database migration, export/restore, split calculation, Supabase RLS isolation and Android device test.
- [ ] Confirm no `.env`, signing keys, service-role keys, passwords, database dumps or personal data are committed.

The project is not considered release-ready until every unchecked item is completed and verified.
