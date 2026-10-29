# APS repository migration

On October 29, 2026, the project owner requested that the Forma ReTrace demonstration application be brought into the Autodesk Platform Services sample repository while respecting its README guidelines, ignore rules and MIT license.

## Sources and preserved content

- Application source: [rachermatt/forma-retrace-demo](https://github.com/rachermatt/forma-retrace-demo), commit `2df0f87553336045c8b3e2f7c40416f25096428b`.
- Target template: [autodesk-platform-services/forma-retrace](https://github.com/autodesk-platform-services/forma-retrace), commit `8f66d5aa79dd0531229cca914555b47394065e7e`.
- The target's original README guidelines are preserved in [APS-REPOSITORY-GUIDELINES.md](APS-REPOSITORY-GUIDELINES.md). The root README follows their title, badge, description, thumbnail, Usage, Development and License format.
- The target MIT `LICENSE`, including its 2026 Autodesk Platform Services copyright, is unchanged. All template `.gitignore` rules remain in order; an application-specific section adds exclusions for local evidence, uploads, cache, coverage and Vercel state.
- The source application, tests, contracts, fixtures, saved synthetic seed, original media and fixed reports are preserved. A byte comparison verified 177 source files unchanged. The source README and ignore file are adapted to the template; only package metadata and the provenance notice otherwise differ from the imported source.
- The application package identifies the MIT license and new repository. The provenance notice retains the boundaries around third-party packages, Autodesk marks and supplied reference images.

No credentials, tokens, local evidence database, private photograph workspace, dependency directory or build output is part of the migration. Existing storage keys, historical names in fixed reports and schema identifiers remain compatible. The source repository and historical packets are not rewritten.

## Validation

- `npm ci`: completed; dependency audit reported no vulnerabilities.
- `npm run build`: passed. The existing non-blocking Lucide module-directive warnings remain.
- `npm test`: 155 passed, zero failed or skipped. These include fixed-packet preservation, source integrity, date precision, quantity comparability, revision relationships and external-write boundaries.
- `npm run demo:broader -- --data-dir <new empty directory>`: recreated the full synthetic example. No external record was created and no recognition model was connected.
- The migrated application was served locally on port 8084 and visually inspected. The gallery thumbnail is a screenshot of its synthetic evidence workspace: `thumbnail.png`, 1264 × 711 pixels, 16:9, 102393 bytes.
- Root README local links resolve; the original MIT license and template ignore-rule prefix are verified unchanged. Local evidence, secrets, dependencies and build output are ignored.

The source repository lists `https://forma-retrace.vercel.app` as its homepage. Its API returned HTTP 403 with `Invalid public demo host` during migration validation; the older `forma-recap.vercel.app` endpoint returned 404. Correct the hosted deployment’s allowed-host configuration and verify its synthetic read-only bootstrap, media and packet routes before advertising it as a working demonstration. The Website field was initially left unset pending verification. The source-connected deployment was subsequently corrected on October 29, 2026 (source commit `c09570b2de2e85683ffe374894b88d0d36bba642`): the renamed host is explicitly allowed, and reserved Vercel rewrite metadata is consumed before scope-filter validation. The decision queue, both bootstraps, source media and fixed packet downloads now return HTTP 200. All 157 tests pass, and the browser shows the public read-only workspace. [Live verification record](DEMO-HOST-VALIDATION.json). The Website field can now link to this verified source-connected demonstration. Migrating this repository does not connect a new Vercel project or establish live APS model/write access. See [deployment notes](VERCEL.md), [the acceptance walkthrough](ACCEPTANCE-WALKTHROUGH.md) and [remaining integration dependencies](development/INTEGRATION-RESEARCH.md).
