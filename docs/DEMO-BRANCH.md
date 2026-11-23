# Anonymous synthetic demo branch

The Autodesk repository's `demo` branch provides a saved, anonymous, read-only demonstration of Forma ReTrace. It is separate from `main` and from the Vercel project already serving [forma-retrace.vercel.app](https://forma-retrace.vercel.app).

**Never merge the demo branch's anonymous startup defaults into `main`.** Use [main](https://github.com/autodesk-platform-services/forma-retrace/tree/main) for authenticated/private application development and editable local workflows. This branch does not introduce enterprise roles or access management.

## Source and preserved records

The synthetic demo environment comes from [rachermatt/forma-retrace-demo at `2c0e5e9`](https://github.com/rachermatt/forma-retrace-demo/commit/2c0e5e9d0d59906d537a019f566f5a3d85bc84e3). The Autodesk `main` base is [`fe7408d`](https://github.com/autodesk-platform-services/forma-retrace/commit/fe7408db44a990899805ac97dbc3b03c980b1634). [Branch provenance](../demo/branch-provenance.json) records these sources and preservation checks.

The source synthetic seed, source media, fixed packets, `api/index.ts` and `vercel.json` are preserved byte-for-byte from the pinned demo source. The Autodesk MIT license and branding notices remain in place. No customer evidence, local databases, credentials or sessions are part of the demonstration.

## Run locally

Use Node.js 24.19 or later and npm 11:

```sh
git clone --branch demo https://github.com/autodesk-platform-services/forma-retrace.git
cd forma-retrace
npm ci
npm run build
npm start
```

Open [http://localhost:8080/](http://localhost:8080/). No `demo:setup`, `.env`, APS application or Autodesk sign-in is required.

`npm start`, `npm run dev` and `npm run demo` all use [the anonymous entrypoint](../scripts/anonymous-demo.ts). Each process starts a fresh, isolated copy of the saved synthetic environment in temporary storage. It does not load `.env`, read APS credentials, honor `APP_MODE`/`DATA_DIR`, or open existing local evidence databases. Restarting recreates the same saved example; temporary storage is not durable user storage.

Only `PORT` is read from the calling shell. It defaults to `8080`; for another port in a POSIX shell, run `PORT=8081 npm start`. `PORT=0` requests an available port for tests; use the URL printed by the server. Native Windows OS execution has not been verified.

The development command watches the anonymous Node entrypoint; rebuild the frontend with `npm run build` after browser-source changes. Main-branch setup and editable-review instructions in the other guides do not change this branch's read-only entrypoints.

## What visitors can do

- Browse the saved synthetic evidence, scope/model associations, findings, annotations and correction history.
- Inspect recapture requests, coverage, manually sourced reconciliation and local Issue/RFI draft previews.
- Explore the saved Model Data & Metrics example and download fixed evidence/model-data reports and manifests.

The current visitor is anonymous. Saved reviewer names identify historical synthetic assessments; they are not the visitor's identity or proof of authentication. Private workspaces, photograph/property uploads, edits, new drafts/packets, live APS access and external submissions are blocked. Disabled interface controls are supplemented by server-side write restrictions. Model quantities, visual observations, inspection acceptance and payment approval remain distinct.

## Deploy the Autodesk demo branch on Vercel

These are setup instructions for a separate Vercel project. This branch work has **not** reconnected, reconfigured or moved the existing `forma-retrace.vercel.app` deployment, and does not switch its source from `rachermatt/forma-retrace-demo`.

1. Create or choose a dedicated Vercel project connected to **`autodesk-platform-services/forma-retrace`**. Leave the existing source-demo project unchanged.
2. In **Project Settings → Environments → Production → Branch Tracking**, enter **`demo`** and save. Imports normally default to `main`; confirm the deployment's source branch is `demo`. [Vercel production-branch documentation](https://vercel.com/docs/git#customizing-the-production-branch).
3. Under **Settings → Build and Deployment**, use the repository root (`.`), the **Vite** framework preset and **Node.js 24.x**. Keep the checked-in `vercel.json`: install `npm ci`, build `npm run build`, output `dist`. Preserve its API/auth rewrites and function file inclusions. [Vercel build settings](https://vercel.com/docs/builds/configure-a-build).
4. No APS credentials, `.env`, database service or `DATA_DIR` setting is required. In **Deployments → Create Deployment**, select the `demo` Git branch and create the deployment. Future pushes to the configured branch can deploy automatically. [Deploy from a Git reference](https://vercel.com/docs/git#creating-a-deployment-from-a-git-reference).
5. Use the new project's assigned URL. Confirm its deployment record identifies the Autodesk repository and `demo` branch before assigning any domain.

Vercel serves the built frontend and invokes [the existing public adapter](../api/index.ts); it does not run the local `npm start` listener. Vercel/team Deployment Protection is separate from application sign-in and is controlled by the project owner; this branch does not change those policies.

## Verify a deployment

Open the assigned URL in a browser without an application session. Confirm that the workspace labels the visitor as anonymous and its data as synthetic/read-only. Inspect the decision queue, element findings, model-data example, source media and an existing packet report.

Check successful reads from `/api/bootstrap`, `/api/v2/fixture/bootstrap`, `/api/v3/fixture/bootstrap` and `/api/model-data/fixture/bootstrap`. The bootstrap should disclose the public read-only deployment. Confirm that mutation attempts, private workspace access and APS sign-in remain blocked. A rendered frontend alone does not verify the API deployment.

For local validation run `npm test` and `npm run build`. Preserve all saved packet bytes and the provenance manifest when refreshing the demo source. Demo-only pull requests must target `demo`, overriding the general `main` target in the shared contribution guide.
