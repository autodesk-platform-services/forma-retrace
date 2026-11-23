# Development guide

> **Demo branch:** `npm start`, `npm run dev` and `npm run demo` serve anonymous, synthetic, read-only data; they do not load `.env` or enable APS access/private imports. Editable and APS setup instructions below describe [`main`](https://github.com/autodesk-platform-services/forma-retrace/tree/main). Use the [demo branch guide](DEMO-BRANCH.md) for this branch.

Setup, optional integrations, validation and troubleshooting for the local Forma ReTrace sample. For the Product Tour and minimal setup, see the [repository README](../README.md). For supported workflows, see [Features and workflows](OVERVIEW.md).

## Prerequisites

- **Node.js 24.19 or later** and **npm 11**. Local validation was performed on macOS; the `.command` launcher is macOS-specific. Other platforms require their own validation.
- Git and a terminal. No APS credentials are needed for the default synthetic workflow.
- For optional live project discovery: an APS **Traditional Web App**, callback `http://localhost:8080/`, and access to the intended project-bearing hub. Authentication alone does not establish project, model or write permissions.

## Build and run locally

```sh
git clone https://github.com/autodesk-platform-services/forma-retrace.git
cd forma-retrace
npm ci
npm run build
npm start
```

Open [http://localhost:8080/](http://localhost:8080/). The server binds to loopback only. On macOS, `Start Forma ReTrace.command` performs dependency installation when needed, builds the application and starts the server; keep its terminal open while using the tool.

The macOS launcher uses the optional `--cache .npm-cache` argument to choose npm's download-cache directory. The standard installation command is `npm ci`.

`npm start` defaults to `fixture` mode with an initially unreviewed synthetic workspace. Saved reviews, original uploads and fixed packets persist under `data/`. Back up the complete directory. Local reviewer identities are self-asserted, and local photographs are not uploaded to Autodesk.

For source development, `npm run dev` watches the Node server and `npm run web:dev` starts Vite. The production build remains available through `npm start`.

## Restore the saved synthetic demonstration

After installing and building:

```sh
npm run demo:setup
npm run demo
```

Open [http://localhost:8080/](http://localhost:8080/), or use `PORT=8081 npm run demo` if that port is already occupied. Setup restores saved findings, annotations, correction history, recapture links, manual reconciliation and a local RFI draft into isolated `data/demo/`. It refuses a nonempty target, does not load `.env`, disables APS credentials and leaves the working databases untouched. See [demo setup and seed validation](DEMO.md).

To create the additional version 0.3 example in a **new empty directory**:

```sh
npm run demo:broader -- --data-dir data/broader-demo
PORT=8083 npm run demo -- --data-dir data/broader-demo
```

Open [http://localhost:8083/](http://localhost:8083/). This records a synthetic drawing-only scope, planned capture, idempotent evidence receipt, reassessment, explicitly sourced manual quantities, local RFI, first packet, later correction and successor packet. Setup refuses an existing directory. Record IDs are saved in that directory's `broader-demo-records.json`. The original four packets remain unchanged. [The example weekly report](development/examples/weekly-review.html) and [corrected successor](development/examples/concealment-successor.html) are preserved fixed copies.

## Optional APS connection

Copy `.env.example` to a private `.env` and supply your own APS client ID, secret and project-bearing hub. Credentials and OAuth tokens stay on the Node server; do not commit `.env`, sessions or uploaded evidence.

`APS_HUB_ID` must identify the **project-bearing Forma/ACC data hub (account)**. It is not the Developer Hub used to register an application, an app/client ID, a project ID, or a project/file URL. Use the hub's UUID in `xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx` hexadecimal form, optionally prefixed with lowercase `b.`:

```dotenv
# Format example only: replace with your authorized data hub's actual ID.
APS_HUB_ID=b.00000000-0000-0000-0000-000000000000
```

The unprefixed UUID is also accepted; the application uses its `b.`-prefixed Data Management representation. Leave `APS_HUB_ID` blank for the default fixture workflow. The official [GET hubs reference](https://aps.autodesk.com/en/docs/data/v2/reference/http/hubs-GET/) describes accessible data hubs and the `b.` conversion. A correctly formatted UUID does not establish that the hub exists, that it contains the intended projects, or that the signed-in user/application has access.

Stop the fixture server, then run:

```sh
APP_MODE=live npm start
```

Use `localhost`, matching the registered callback, and open **APS connection** to sign in and request projects. Missing access produces an error and never substitutes synthetic evidence. In **Model Data & Metrics → Private imported property extracts → Sources & imports**, browse authorized projects, folders, files, exact versions and processed 3D viewables, then extract and import their properties using a server-held receipt. This adapter is covered by mocked upstream tests; live customer model access has not been verified. Native Autodesk model links are shown only when supplied by APS. Embedded Viewer and unattended extraction remain dependencies. Local photograph review is independent of APS and unavailable in live mode; the private model-data library works in either mode. [APS verification](APS-VERIFICATION.md) and [model-access dependencies](MODEL-ACCESS.md) describe the integration boundaries and required permissions.

## Validation

```sh
npm test
npm run build
```

`npm test` uses Node.js to enumerate test files and passes their explicit paths to the Node test runner; test discovery does not depend on shell wildcard expansion. Additional runner options are forwarded, for example:

```sh
npm test -- --test-name-pattern=normalization
```

Native Windows OS execution has not been verified here.

Saved local model-data profiles can also run without a browser using `npm run model-data:process -- --data-dir data --dataset-id <id> --profile-id <id>`; see [CLI usage and publication gates](model-data-metrics/IMPLEMENTED.md#run-saved-local-profiles-without-a-browser).

Focused tests cover immutable revisions and snapshots, relationships, date precision, comparable units, unknown values, duplicate prevention, source integrity, offline receipts and external-write boundaries. The [optional GitHub Actions template](ci/README.md) provides the same checks plus demo setup; copying this sample does not enable that workflow automatically.

## Deployment

The included `vercel.json` and `api/index.ts` support the public **synthetic, read-only** adapter. Configure the repository root, Vite build/output settings and Node.js 24.x as described in [Vercel deployment notes](VERCEL.md). Check bootstrap, media and packet routes; a rendered frontend alone does not verify the API deployment.

A shared writable deployment needs durable database/media storage, authenticated participants and project roles, upload security, retention/backup rules and concurrent-instance testing. The included temporary Vercel storage is not a shared writable evidence database. Do not expose the local photograph or APS-session workflow publicly without those controls.

## Known limitations and troubleshooting

- **Port already in use:** stop the other instance or provide another `PORT`. The OAuth callback must still match the live APS application's configured URL.
- **Demo setup refuses a directory:** select a new empty directory and pass the same `--data-dir` to setup and run; do not erase working evidence to reset the demo.
- **Missing or changed evidence:** restore the original source from a backup. Source hashes are checked before review/export; historical packets retain their embedded bytes.
- **Pending device capture:** keep the original file until an explicit server receipt is confirmed. Device storage can be lost through browser cleanup. The queue supports already-loaded assignments; no cold offline application shell or native background sync is provided.
- **No live models or external record:** property extraction requires an authorized signed-in user, permitted exact model version and processed 3D derivative. Embedded viewing additionally needs the qualified token-preserving asset proxy. External records require destination permissions and evidence-attachment handling first. Local drafts and manually reported references are not verified API receipts; external submission remains disabled.

This is a single-user prototype. It does not establish enterprise identity, reviewer authority, inspection certification, automatic registration, automatic installed quantities or recognition accuracy. Review counts never become installation quantities. SQLite append-only triggers preserve application history but are not a tamper-proof ledger against a filesystem administrator. Original source material, prior product labels in fixed snapshots, compatibility identifiers and actual Autodesk ReCap references remain preserved for provenance.

Further information:

- [Implementation and API decisions](IMPLEMENTATION.md)
- [Current delivery status and remaining dependencies](development/BROADER-STATUS.md)
- [Integration and research dependencies](development/INTEGRATION-RESEARCH.md)
- [Subsequent increments and acceptance criteria](BACKLOG.md)
- [Logo provenance and branding](BRAND-ASSETS.md)
- [Rename compatibility notes](REBRANDING.md)
- [Repository issues and support questions](https://github.com/autodesk-platform-services/forma-retrace/issues)

This sample was migrated from [the Forma ReTrace demonstration repository](https://github.com/rachermatt/forma-retrace-demo), retaining its source evidence, synthetic demo and historical exports. It is sample software, not a product release or a verified live construction integration.
