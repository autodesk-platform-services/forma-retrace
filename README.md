# Forma ReTrace

![platform](https://img.shields.io/badge/platform-macOS%20validated-lightgray.svg)
[![Node.js](https://img.shields.io/badge/Node.js-24.19%2B-blue.svg)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-11-blue.svg)](https://www.npmjs.com/)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## Objective

Forma ReTrace helps teams review construction evidence and prepare traceable model-data results. This `demo` branch provides an **anonymous, synthetic, read-only** example with saved findings, review history and fixed reports.

## Demo

Explore the [Forma ReTrace Product Tour](https://product-tours.autodesk.com/psl/a3190wzs).

The [existing hosted demo](https://forma-retrace.vercel.app) is separate; creating this branch does not change its Vercel project or source repository.

## Quick Getting Started

Requires Git, Node.js **24.19 or later**, and **npm 11**.

```sh
git clone --branch demo https://github.com/autodesk-platform-services/forma-retrace.git
cd forma-retrace
npm ci
npm run build
npm start
```

Open [http://localhost:8080/](http://localhost:8080/). No setup command, `.env`, APS credentials or sign-in is required. Visitors can inspect saved records; uploads and edits are blocked. `npm run dev` and `npm run demo` use the same anonymous environment.

## Documentation

- [Demo branch, deployment and provenance](docs/DEMO-BRANCH.md)
- [Features and workflows](docs/OVERVIEW.md)
- [Model Data & Metrics example](docs/model-data-metrics/IMPLEMENTED.md)

## Contribution Guidelines

Keep demo-only changes on `demo`; **never merge them into `main`**. Use [the main branch](https://github.com/autodesk-platform-services/forma-retrace/tree/main) for authenticated/private application work. See [CONTRIBUTING.md](CONTRIBUTING.md) for checks and reporting issues.

## License

[MIT License](LICENSE). See [NOTICE.md](NOTICE.md) for branding and third-party notices.

## Author

[Matt Racher](https://github.com/rachermatt).
