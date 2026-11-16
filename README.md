# Forma ReTrace

![platform](https://img.shields.io/badge/platform-macOS%20validated-lightgray.svg)
[![Node.js](https://img.shields.io/badge/Node.js-24.19%2B-blue.svg)](https://nodejs.org/)
[![npm](https://img.shields.io/badge/npm-11-blue.svg)](https://www.npmjs.com/)
[![license](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

## Objective

Forma ReTrace helps teams review dated site evidence against construction scope and turn versioned model data into reusable datasets. It connects sources, reviewer findings and corrections, supporting classification, rule-based model quantities, follow-up work and fixed reports.

## Demo

Explore the [Forma ReTrace Product Tour](https://product-tours.autodesk.com/psl/a3190wzs) for a guided introduction.

Try the [live synthetic demo](https://forma-retrace.vercel.app), which is read-only. Use the local application below to edit reviews and import data.

## Quick Getting Started

Requires Git, Node.js **24.19 or later**, and **npm 11**.

```sh
git clone https://github.com/autodesk-platform-services/forma-retrace.git
cd forma-retrace
npm ci
npm run build
npm start
```

Open [http://localhost:8080/](http://localhost:8080/). The default synthetic workspace requires no APS credentials. To restore a populated local example, follow the [saved demo setup](docs/DEMO.md).

## Documentation

- [Features and workflows](docs/OVERVIEW.md)
- [Development, APS setup and troubleshooting](docs/DEVELOPMENT.md)
- [Model Data & Metrics walkthrough](docs/model-data-metrics/IMPLEMENTED.md)
- [Vercel deployment](docs/VERCEL.md)
- [Roadmap and remaining dependencies](docs/BACKLOG.md)

## Contribution Guidelines

See [CONTRIBUTING.md](CONTRIBUTING.md) for development checks, pull requests and reporting issues.

## License

[MIT License](LICENSE). See [NOTICE.md](NOTICE.md) for branding and third-party notices.

## Author

[Matt Racher](https://github.com/rachermatt).
