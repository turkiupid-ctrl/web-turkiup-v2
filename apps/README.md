# Applications

Each Vercel project uses its app-specific `vercel.json` `ignoreCommand` to skip a deployment when the app folder and shared packages are unchanged. Changes to `packages`, root workspace configuration, or the ignore script intentionally trigger all apps so shared behavior stays consistent.

The deployable applications will be introduced here incrementally:

- `web-public` for the main TurkiUp website.
- `portal-user` for the user portal.
- `portal-admin` for the admin portal.
- `tes-minat-bakat` for the interest and aptitude assessment.

The existing `frontend` application remains the source of truth until each application is migrated and verified.
