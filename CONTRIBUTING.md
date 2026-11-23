# Contributing to Forma ReTrace

Use [GitHub Issues](https://github.com/autodesk-platform-services/forma-retrace/issues) to report a reproducible bug or propose a change. Include the expected behavior, steps to reproduce it, and relevant environment details. Use synthetic examples and remove credentials, tokens, private photographs and customer information from reports.

## Develop and validate

Follow the [anonymous demo guide](docs/DEMO-BRANCH.md) to install and run this branch. Create a branch for your change and run the checks relevant to it. Application changes should pass:

```sh
npm test
npm run build
```

For documentation-only changes, check relative links, example commands and Markdown formatting. Keep the root README short; place detailed instructions in the relevant document under `docs/`.

## Preserve the review record

- Retain original evidence, source/model-version references, correction history and fixed exported snapshots.
- Keep synthetic examples separate from imported or live data, and make their labels explicit.
- Keep unknown quantities distinct from zero, and model-derived quantities distinct from site observations, acceptance and payment decisions.
- Keep credentials and tokens on the server. Do not commit `.env`, local databases, uploaded originals or sessions.
- Describe live integration and research limits accurately; successful sign-in alone does not establish model access or write permissions.

## Submit a pull request

Open a pull request against **`demo`** for anonymous-demo changes, describing the problem, resulting behavior and validation performed. **Never merge `demo` into `main`.** Authenticated/private application changes belong on [main](https://github.com/autodesk-platform-services/forma-retrace/tree/main) and follow its contribution guide. Link a relevant issue when available and include screenshots for visible interface changes. Preserve the [MIT license](LICENSE), [branding notices](NOTICE.md) and ignore protections.
