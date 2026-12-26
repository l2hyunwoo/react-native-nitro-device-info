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

For a failed deployment, inspect the GitHub Actions logs before changing dependencies or rebuilding locally.

### Publishing the site

Pull requests and merges only build and check the site. The public site changes when a version is published to npm:

- `/react-native-nitro-device-info/` shows the docs of the `latest` version of `react-native-nitro-device-info`.
- `/react-native-nitro-device-info/next/` shows the docs of the `next` version of `@nitro-device-info/react-native`.

After npm accepts a version, the release workflow starts `docs-deploy.yml` on `main`. It builds both parts from their release tags, so docs merged after a release wait for the next one. If the publish fails, the site does not change.

To publish a docs fix before the next release:

1. Merge the fix into `main`, or into `v2` for the prerelease docs. This keeps it in later versions.
2. Copy only that commit to the branch `docs/v<version>` of the published version. If the branch exists on GitHub, use `git switch "docs/v$version"` instead of creating it.

   ```sh
   git fetch origin --tags
   version=$(npm view react-native-nitro-device-info dist-tags.latest)
   git switch --no-track -c "docs/v$version" "react-native-nitro-device-info@$version"
   git cherry-pick -x <commit>
   git push origin "docs/v$version"
   ```

   For the prerelease docs, use the prerelease version and its tag:

   ```sh
   version=$(npm view @nitro-device-info/react-native dist-tags.next)
   git switch --no-track -c "docs/v$version" "@nitro-device-info/react-native@$version"
   ```

3. Start the workflow. It uses the `docs/v<version>` branch instead of the tag.

   ```sh
   gh workflow run docs-deploy.yml --ref main
   ```

The branch may change only `docs/`; the workflow stops otherwise. The next release has its own tag, so the branch is no longer used after it.
