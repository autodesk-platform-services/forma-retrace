# Features and workflows

> **Demo branch:** `npm start`, `npm run dev` and `npm run demo` serve anonymous, synthetic, read-only data; they do not load `.env` or enable APS access/private imports. Editable and APS setup instructions below describe [`main`](https://github.com/autodesk-platform-services/forma-retrace/tree/main). Use the [demo branch guide](DEMO-BRANCH.md) for this branch.

Forma ReTrace is a human-reviewed construction evidence sample built with React, TypeScript, Node.js and SQLite. It connects dated photographs and other capture evidence to a defined trade package, location and optional model elements, preserving source references, reviewer findings and later corrections.

The sample includes a weekly decision queue, BIM-optional scope dossiers, individual element findings and annotations, planned field capture assignments, a persistent device capture queue, manual quantity reconciliation, local Issue/RFI drafts, lookahead and handover checklists, and fixed HTML/JSON evidence packets. A bounded research workbench records experimental proposals and reviewer corrections; it does not include a production object detector or validated automatic measurement.

Local synthetic and imported-photograph workspaces remain separate. APS integration supports server-side authentication, authorized project/folder/file/version browsing and read-only 3D-viewable property extraction into a private model-data library. Embedded model viewing, verified 3D registration and external Issue/RFI/Asset writes require separate access and integration validation. Visible installation is distinct from inspection acceptance, contractual completion and payment approval; unknown quantities remain unknown.

The new **Model Data & Metrics** workspace imports versioned property extracts, normalizes typed attributes and units, applies versioned classification and quantity rules, reviews data-quality exceptions, groups source rooms and exports fixed CSV/JSON/HTML datasets. It includes a populated synthetic example and a separate editable local library. See the [implemented features and walkthrough](model-data-metrics/IMPLEMENTED.md), [import contract](model-data-metrics/DATA-CONTRACT.md) and [remaining production requirements](model-data-metrics/IMPLEMENTATION-PLAN.md).

![Forma ReTrace evidence workspace](../thumbnail.png)

## Using the application

The [public synthetic demonstration](https://forma-retrace.vercel.app) presents a saved, **read-only** example. The renamed host and decision-queue routing were corrected and verified on October 29, 2026; [the deployment checks](DEMO-HOST-VALIDATION.json) record successful bootstrap, queue, media and fixed-packet reads with write/private-workspace guards preserved. Visitor photograph uploads, review edits, APS sign-in and external submissions are disabled. Use the [saved local demonstration](DEMO.md) for editable workflows. The hosted demo remains connected to the source demonstration repository; importing this APS repository does not create a separate Vercel deployment.

For a complete saved example, follow [the acceptance walkthrough](ACCEPTANCE-WALKTHROUGH.md) and [the broader workflow walkthrough](development/BROADER-STATUS.md). The main sequence is:

1. Open **Decision queue** to inspect evidence gaps, overdue assignments and unresolved follow-up work. Use **Scope & dossier** for a stable item history, with or without BIM.
2. Open **Evidence workspace** to compare the dated synthetic captures. In **Element review**, save independent findings for DUCT-01 and DUCT-03, with rationale, uncertainty and separate image annotations. Historical scope assessments remain separate from element findings.
3. Request a better viewpoint, assign an owner and deadline, and link subsequent evidence. Evidence delivery leaves reassessment pending; a reviewer records the subsequent finding without replacing the original capture or model references.
4. Reconcile trade-reported information, reviewed visual support, unresolved scope, inspections and manual approvals separately. Quantities require units, scope, period, source and measurement basis. Comparisons occur only for compatible quantities; review coverage is not percent complete.
5. Prepare an editable local Issue/RFI draft, inspect the **Review log**, and create a fixed evidence packet. Later corrections append history and do not alter earlier snapshots.
6. Open **Model Data & Metrics** for the separate source-model workflow: inspect normalized equipment attributes, independent classification quantities, candidate room relationships and fixed dataset exports. Its model-derived quantities never become field-installed quantities.

The synthetic workspace only accepts the bundled, clearly labeled test image. Import authorized JPEG, PNG or WebP photographs into the separate **Local photographs** workspace. Capture dates support unknown, date-only and timezone-bearing timestamp precision; upload time is recorded independently. Originals and annotation data are stored separately. A manual plan pin or model association is not verified 3D registration.

## Further reading

See the [development guide](DEVELOPMENT.md) for local setup, optional APS access, validation and troubleshooting, and the [repository README](../README.md) for the Product Tour and quick start.
