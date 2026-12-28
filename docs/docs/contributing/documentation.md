---
description: "Run the Nitro Device Info documentation site locally, and add or change a page."
---

# Contributing to Documentation

This site is built with VitePress. The pages are in `docs/docs/`, and the menu and site settings are in `docs/.vitepress/site.mts`.

## Run the site

Run these commands from the repository root:

```bash
cd docs
yarn install --immutable
yarn dev
```

Open the URL that VitePress prints. It must include the `/react-native-nitro-device-info/` base path.

To build and preview the production site, run these in the same directory:

```bash
yarn build
yarn preview
```

The result is in `doc_build/`. The build fails if a translation, link, or heading anchor is missing.

## Choose the right page

| Content | Location | Purpose |
| --- | --- | --- |
| Installation and configuration | `guide/getting-started.md`, `guide/expo-setup.md` | Requirements, commands, and verification |
| First working example | `guide/quick-start.md` | A short path from installation to use |
| Reactive usage | `guide/react-hooks.md` | Update sources, initial values, and component patterns |
| Exact API contracts | `api/` | Signatures, units, platform behavior, and errors |
| Migration | `api/migration.md` | Entry points, mappings, and compatibility exceptions |
| Task-specific code | `examples/` | Examples that build on the guides |

These paths are relative to `docs/docs/`. Static assets belong in `docs/docs/public/`.

## Write examples readers can use

- Identify the import path. Root APIs and `/compat` APIs have different names and return types.
- Use `tsx` for code containing JSX.
- Include imports in standalone examples. Label fragments that depend on earlier code.
- Explain unavailable values, units, platform restrictions, and Promise rejection.
- Keep required setup before the code that needs it.
- Label type errors that are there on purpose, and do not show members that do not exist.
- When you give a performance number, include the test conditions. Do not call an API fast only because it is synchronous.

Use the TypeScript types that the package exports. Signatures come from [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts). For what each platform does, read the Swift, Kotlin, and web code.

## Maintain availability badges

Every new API section, and every row that groups properties, needs a badge for its first version and badges for its platforms. Use the existing `rp-badge` spans, and keep the text inside each span so that it also appears in Markdown exports and MCP searches.

See the [badge definitions](/api/#availability-badges). Before you replace `Unreleased` with `Since v…`, confirm that the version is on npm and read its source. Check the native code too: an API can be declared before a platform implements it.

When a platform starts to return a real value instead of a fallback value, update its badge and say which release was the first to do so. Keep the version in which the API first appeared. Check the Swift, Kotlin, and web code separately.

## Add or change a page

1. Create or edit a Markdown file under the appropriate content directory.
2. Add new pages to `groups` in `docs/.vitepress/site.mts`, with an English and a Korean title.
3. Use content-root links such as `/guide/quick-start`, or relative Markdown links. On Korean pages, start root links with `/ko/`. Do not repeat the deployment base in internal links.
4. Keep existing page paths and heading anchors when possible.
5. Update related examples and both READMEs if the change affects them.
6. Build and preview the site. Check changed links and search results.

English is the source language. Keep a Korean counterpart for every page under `docs/docs/ko/`. Record `translationOf` and `sourceCommit` in Korean frontmatter. Preserve API names, commands, types, numbers, units, return values, permissions, requirements, exceptions, and explicit heading IDs. See [Korean translation maintenance](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/docs/I18N_PLAN.ko.md).

## AI-readable documentation

The site build generates page Markdown, `llms.txt`, and `llms-full.txt` for each language.

The MCP server has its own copy of the docs, made when the package is built. Publishing the website does not update an MCP package that is already on npm. After you change the docs, rebuild and test that package.

A search result can show one section without the rest of the page. In each section, write out the API names, import paths, fallback values, and compatibility differences that it depends on.

The library package includes the English `guide/`, `api/`, and `examples/` pages in `docs/`. `yarn prepare` copies them with relative links and without badge markup. Edit only the pages in `docs/docs/`.

`yarn docs:versions` compares the versions and peer ranges in the docs with `package.json`. CI runs it. Run `yarn docs:versions --write` to update them.

The tables in `api/platform-support.md` come from `packages/react-native-nitro-device-info/platform-support.json`. After changing that file, run `yarn docs:platforms --write`. CI compares them.

## Deployment

When a pull request changes `docs/**`, a workflow builds the site and uploads the result for review.

A merge does not publish the site. The docs of a version are published after npm accepts that version. To publish a docs fix earlier, follow [Publishing the site](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/docs/README.md#publishing-the-site). If publication fails, check the [Actions logs](https://github.com/l2hyunwoo/react-native-nitro-device-info/actions) and GitHub Pages settings.
