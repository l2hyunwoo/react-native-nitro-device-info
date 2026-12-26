# Documentation Development

[English](README.md) | [한국어](README-ko.md)

The site uses VitePress. `docs/yarn.lock` pins the version used by CI.

## Run locally

From the repository root:

```bash
cd docs
yarn install --immutable
yarn dev
```

Use the URL printed by VitePress. The site base path is `/react-native-nitro-device-info/`.

```bash
# From docs/
yarn build
yarn preview
```

Production output is `docs/doc_build/`, relative to the repository root. Do not edit build output or remove the lockfile to resolve build errors.

## Source layout

```text
docs/
├── .vitepress/
│   ├── site.mts              # Name, URLs, and menu
│   ├── config.mts
│   └── theme/                # family.css is shared; site.css has the accent colors
├── scripts/                  # AI text output and checks on the built site
├── package.json
├── yarn.lock                 # Docs have their own dependency installation
└── docs/                     # Content root
    ├── index.md              # Homepage
    ├── guide/
    ├── api/
    ├── examples/
    ├── contributing/
    ├── ko/                   # Korean counterparts, with the same page paths
    └── public/               # Shared static assets
```

English pages keep their existing URLs. Korean pages use `/ko/` and the built-in language selector. See [Korean translation maintenance](I18N_PLAN.ko.md) for metadata and review requirements.

## Edit and verify

1. Edit the English Markdown page in `docs/docs/` and its Korean counterpart in `docs/docs/ko/`.
2. For a new page, add it to `groups` in `.vitepress/site.mts` with both titles.
3. Match API examples against the source interface and platform implementations. Update the English and Korean READMEs when relevant.
4. Run `yarn build`, then `yarn preview`.
5. Check changed routes, heading links, both directions of language switching, search results, and examples.

The website shows the docs of the versions on npm, so a merged change appears after the next release. Keep property access, synchronous methods, Promise methods, and `/compat` imports distinct. Do not maintain a second copy of the full TypeScript interface in Markdown.

`yarn build` also writes page Markdown, `llms.txt`, and `llms-full.txt` for each language. It then checks translations, links, heading anchors, and images.

## MCP corpus

The MCP package bundles the API specs, site Markdown, and root README at build time. After changing source documentation, rebuild it from the repository root:

```bash
yarn workspace @react-native-nitro-device-info/mcp-server build
yarn workspace @react-native-nitro-device-info/mcp-server test --runInBand
```

Its documentation is a release snapshot, not a live fetch from this website. A documentation deployment does not update an already published MCP package.

## Deployment

The workflows are `.github/workflows/docs-validation.yml` and `.github/workflows/docs-deploy.yml`. They install with `yarn install --immutable`, build the site, and use `docs/doc_build/`.

A merge does not publish the site. When npm accepts a version from `v2`, the release workflow starts the deployment workflow on `main`, which publishes the docs of that version under `/next/`. To publish a docs fix before the next release, follow [Publishing the site](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/docs/README.md#publishing-the-site) on `main`. For a failed deployment, inspect the GitHub Actions logs before changing dependencies or rebuilding locally.
