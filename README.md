# Forma ReTrace

![platform](https://img.shields.io/badge/platform-macOS%20validated-lightgray.svg)
[![Node.js](https://img.shields.io/badge/Node.js-24.19%2B-blue.svg)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-11-blue.svg)](https://www.npmjs.com/)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

Forma ReTrace is a human-reviewed construction evidence sample built with React, TypeScript, Node.js and SQLite. It connects dated photographs and other capture evidence to a defined trade package, location and optional model elements, preserving source references, reviewer findings and later corrections.

The sample includes a weekly decision queue, BIM-optional scope dossiers, individual element findings and annotations, planned field capture assignments, a persistent device capture queue, manual quantity reconciliation, local Issue/RFI drafts, lookahead and handover checklists, and fixed HTML/JSON evidence packets. A bounded research workbench records experimental proposals and reviewer corrections; it does not include a production object detector or validated automatic measurement.

Local synthetic and imported-photograph workspaces remain separate. APS integration supports server-side authentication, authorized project/folder/file/version browsing and read-only 3D-viewable property extraction into a private model-data library. Embedded model viewing, verified 3D registration and external Issue/RFI/Asset writes require separate access and integration validation. Visible installation is distinct from inspection acceptance, contractual completion and payment approval; unknown quantities remain unknown.

The new **Model Data & Metrics** workspace imports versioned property extracts, normalizes typed attributes and units, applies versioned classification and quantity rules, reviews data-quality exceptions, groups source rooms and exports fixed CSV/JSON/HTML datasets. It includes a populated synthetic example and a separate editable local library. See the [implemented features and walkthrough](docs/model-data-metrics/IMPLEMENTED.md), [import contract](docs/model-data-metrics/DATA-CONTRACT.md) and [remaining production requirements](docs/model-data-metrics/IMPLEMENTATION-PLAN.md).

![Forma ReTrace evidence workspace](thumbnail.png)

## Usage

The [public synthetic demonstration](https://forma-retrace.vercel.app) presents a saved, **read-only** example. The renamed host and decision-queue routing were corrected and verified on October 29, 2026; [the deployment checks](docs/DEMO-HOST-VALIDATION.json) record successful bootstrap, queue, media and fixed-packet reads with write/private-workspace guards preserved. Visitor photograph uploads, review edits, APS sign-in and external submissions are disabled. Use the reproducible local demonstration below for editable workflows. The hosted demo remains connected to the source demonstration repository; importing this APS repository does not create a separate Vercel deployment.

For a complete saved example, follow [the acceptance walkthrough](docs/ACCEPTANCE-WALKTHROUGH.md) and [the broader workflow walkthrough](docs/development/BROADER-STATUS.md). The main sequence is:

1. Open **Decision queue** to inspect evidence gaps, overdue assignments and unresolved follow-up work. Use **Scope & dossier** for a stable item history, with or without BIM.
2. Open **Evidence workspace** to compare the dated synthetic captures. In **Element review**, save independent findings for DUCT-01 and DUCT-03, with rationale, uncertainty and separate image annotations. Historical scope assessments remain separate from element findings.
3. Request a better viewpoint, assign an owner and deadline, and link subsequent evidence. Evidence delivery leaves reassessment pending; a reviewer records the subsequent finding without replacing the original capture or model references.
4. Reconcile trade-reported information, reviewed visual support, unresolved scope, inspections and manual approvals separately. Quantities require units, scope, period, source and measurement basis. Comparisons occur only for compatible quantities; review coverage is not percent complete.
5. Prepare an editable local Issue/RFI draft, inspect the **Review log**, and create a fixed evidence packet. Later corrections append history and do not alter earlier snapshots.
6. Open **Model Data & Metrics** for the separate source-model workflow: inspect normalized equipment attributes, independent classification quantities, candidate room relationships and fixed dataset exports. Its model-derived quantities never become field-installed quantities.

The synthetic workspace only accepts the bundled, clearly labeled test image. Import authorized JPEG, PNG or WebP photographs into the separate **Local photographs** workspace. Capture dates support unknown, date-only and timezone-bearing timestamp precision; upload time is recorded independently. Originals and annotation data are stored separately. A manual plan pin or model association is not verified 3D registration.

## Development

### Prerequisites

- **Node.js 24.19 or later** and **npm 11**. Local validation was performed on macOS; the `.command` launcher is macOS-specific. Other platforms require their own validation.
- Git and a terminal. No APS credentials are needed for the default synthetic workflow.
- For optional live project discovery: an APS **Traditional Web App**, callback `http://localhost:8080/`, and access to the intended project-bearing hub. Authentication alone does not establish project, model or write permissions.

### Build and run locally

```sh
git clone https://github.com/autodesk-platform-services/forma-retrace.git
cd forma-retrace
npm ci --cache .npm-cache
npm run build
npm start
```

Open [http://localhost:8080/](http://localhost:8080/). The server binds to loopback only. On macOS, `Start Forma ReTrace.command` performs dependency installation when needed, builds the application and starts the server; keep its terminal open while using the tool.

`npm start` defaults to `fixture` mode with an initially unreviewed synthetic workspace. Saved reviews, original uploads and fixed packets persist under `data/`. Back up the complete directory. Local reviewer identities are self-asserted, and local photographs are not uploaded to Autodesk.

For source development, `npm run dev` watches the Node server and `npm run web:dev` starts Vite. The production build remains available through `npm start`.

### Restore the saved synthetic demonstration

After installing and building:

```sh
npm run demo:setup
npm run demo
```

Open [http://localhost:8080/](http://localhost:8080/), or use `PORT=8081 npm run demo` if that port is already occupied. Setup restores saved findings, annotations, correction history, recapture links, manual reconciliation and a local RFI draft into isolated `data/demo/`. It refuses a nonempty target, does not load `.env`, disables APS credentials and leaves the working databases untouched. See [demo setup and seed validation](docs/DEMO.md).

To create the additional version 0.3 example in a **new empty directory**:

```sh
npm run demo:broader -- --data-dir data/broader-demo
PORT=8083 npm run demo -- --data-dir data/broader-demo
```

Open [http://localhost:8083/](http://localhost:8083/). This records a synthetic drawing-only scope, planned capture, idempotent evidence receipt, reassessment, explicitly sourced manual quantities, local RFI, first packet, later correction and successor packet. Setup refuses an existing directory. Record IDs are saved in that directory's `broader-demo-records.json`. The original four packets remain unchanged. [The example weekly report](docs/development/examples/weekly-review.html) and [corrected successor](docs/development/examples/concealment-successor.html) are preserved fixed copies.

### Optional APS connection

Copy `.env.example` to a private `.env` and supply your own APS client ID, secret and project-bearing hub. Credentials and OAuth tokens stay on the Node server; do not commit `.env`, sessions or uploaded evidence.

Stop the fixture server, then run:

```sh
APP_MODE=live npm start
```

Use `localhost`, matching the registered callback, and open **APS connection** to sign in and request projects. Missing access produces an error and never substitutes synthetic evidence. In **Model Data & Metrics → Private imported property extracts → Sources & imports**, browse authorized projects, folders, files, exact versions and processed 3D viewables, then extract and import their properties using a server-held receipt. This adapter is covered by mocked upstream tests; live customer model access has not been verified. Native Autodesk model links are shown only when supplied by APS. Embedded Viewer and unattended extraction remain dependencies. Local photograph review is independent of APS and unavailable in live mode; the private model-data library works in either mode. [APS verification](docs/APS-VERIFICATION.md) and [model-access dependencies](docs/MODEL-ACCESS.md) describe the integration boundaries and required permissions.

### Validation

```sh
npm test
npm run build
```

Saved local model-data profiles can also run without a browser using `npm run model-data:process -- --data-dir data --dataset-id <id> --profile-id <id>`; see [CLI usage and publication gates](docs/model-data-metrics/IMPLEMENTED.md#run-saved-local-profiles-without-a-browser).

Focused tests cover immutable revisions and snapshots, relationships, date precision, comparable units, unknown values, duplicate prevention, source integrity, offline receipts and external-write boundaries. The [optional GitHub Actions template](docs/ci/README.md) provides the same checks plus demo setup; copying this sample does not enable that workflow automatically.

### Deployment

The included `vercel.json` and `api/index.ts` support the public **synthetic, read-only** adapter. Configure the repository root, Vite build/output settings and Node.js 24.x as described in [Vercel deployment notes](docs/VERCEL.md). Check bootstrap, media and packet routes; a rendered frontend alone does not verify the API deployment.

A shared writable deployment needs durable database/media storage, authenticated participants and project roles, upload security, retention/backup rules and concurrent-instance testing. The included temporary Vercel storage is not a shared writable evidence database. Do not expose the local photograph or APS-session workflow publicly without those controls.

### Known limitations and troubleshooting

- **Port already in use:** stop the other instance or provide another `PORT`. The OAuth callback must still match the live APS application's configured URL.
- **Demo setup refuses a directory:** select a new empty directory and pass the same `--data-dir` to setup and run; do not erase working evidence to reset the demo.
- **Missing or changed evidence:** restore the original source from a backup. Source hashes are checked before review/export; historical packets retain their embedded bytes.
- **Pending device capture:** keep the original file until an explicit server receipt is confirmed. Device storage can be lost through browser cleanup. The queue supports already-loaded assignments; no cold offline application shell or native background sync is provided.
- **No live models or external record:** property extraction requires an authorized signed-in user, permitted exact model version and processed 3D derivative. Embedded viewing additionally needs the qualified token-preserving asset proxy. External records require destination permissions and evidence-attachment handling first. Local drafts and manually reported references are not verified API receipts; external submission remains disabled.

This is a single-user prototype. It does not establish enterprise identity, reviewer authority, inspection certification, automatic registration, automatic installed quantities or recognition accuracy. Review counts never become installation quantities. SQLite append-only triggers preserve application history but are not a tamper-proof ledger against a filesystem administrator. Original source material, prior product labels in fixed snapshots, compatibility identifiers and actual Autodesk ReCap references remain preserved for provenance.

Further information:

- [Implementation and API decisions](docs/IMPLEMENTATION.md)
- [Current delivery status and remaining dependencies](docs/development/BROADER-STATUS.md)
- [Integration and research dependencies](docs/development/INTEGRATION-RESEARCH.md)
- [Subsequent increments and acceptance criteria](docs/BACKLOG.md)
- [Logo provenance and branding](docs/BRAND-ASSETS.md)
- [Rename compatibility notes](docs/REBRANDING.md)
- [Repository issues and support questions](https://github.com/autodesk-platform-services/forma-retrace/issues)

This sample was migrated from [the Forma ReTrace demonstration repository](https://github.com/rachermatt/forma-retrace-demo), retaining its source evidence, synthetic demo and historical exports. It is sample software, not a product release or a verified live construction integration.

## License

This sample is licensed under the [MIT License](LICENSE), copyright © 2026 Autodesk Platform Services. The repository's template license is preserved. Third-party dependencies retain their respective licenses; Autodesk branding and supplied reference-image rights are described in [NOTICE.md](NOTICE.md).
