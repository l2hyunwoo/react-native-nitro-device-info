# Releasing packages

[English](RELEASING.md) | [한국어](RELEASING-ko.md)

This guide is for maintainers who publish the 2.x packages from the `v2` branch:

- `@nitro-device-info/react-native`
- `@nitro-device-info/nitro-ui`
- `@nitro-device-info/mcp-server`, on its own version line (see [MCP server](#mcp-server))

The first two packages have the same version. 2.x is in Changesets prerelease mode (`.changeset/pre.json`, tag `next`), so versions are `2.0.0-next.N` and npm installs them only with the `next` dist-tag. The 1.x package `react-native-nitro-device-info` is released from `main` by a different workflow.

For changeset authoring, see [CONTRIBUTING](../CONTRIBUTING.md#publishing-to-npm).

## Configure publication

- Allow GitHub Actions to create pull requests in repository settings. The [Release (next) workflow](workflows/release-next.yml) uses Changesets to manage a version PR on `v2`.
- Configure the `npm` GitHub environment and any required reviewers. Its deployment branches must include `v2`; otherwise the publish job cannot start.
- For each package, configure a [trusted publisher](https://docs.npmjs.com/trusted-publishers/) with owner `l2hyunwoo`, repository `react-native-nitro-device-info`, workflow `release-next.yml`, and environment `npm`. npm accepts a trusted publisher only for a package that exists, so do the [first publication](#first-publication) first.
- The publish job uses Node 22.14+ and npm 11.5.1+ with `id-token: write`. It uses OIDC and provenance. It does not use a long-lived `NPM_TOKEN`.
- In the same trusted publisher settings, select **Allow npm dist-tag**. The workflow needs it to move `latest`.

## Release sequence

1. Merge pull requests that add changesets for `@nitro-device-info/react-native`. Each pull request runs a dry run (see below).
2. A push to `v2` opens or updates **chore(release): version packages (next)**. It increments the prerelease number, copies the version to `@nitro-device-info/nitro-ui`, and updates `packages/react-native/CHANGELOG.md`.
3. Review and merge the version PR.
4. The push of the merged version PR has no pending changesets and unpublished versions. The workflow then runs full CI, builds and packs both packages, and publishes the checked archives:
   - `npm publish <archive> --provenance --access public --tag next`
   - Git tag `<package-name>@<version>`
   - `gh release create <tag> --prerelease`, with notes from the CHANGELOG section of that version
   - `npm dist-tag add <package-name>@<version> latest`, only while `latest` is an older prerelease. If npm refuses it, the job prints a warning with the command to run by hand.

Publication requires a push to `v2`, no pending changesets, and archives from a clean checkout. Release concurrency never cancels a run that publishes.

## Dry run on pull requests

On a pull request to `v2`, the **Dry Run** job applies the pending changesets in its checkout (`yarn version-packages`). Then it builds both packages, runs nitrogen for NitroUI, packs and validates the archives, and runs `yarn test:release`. The log shows the planned `npm publish … --tag next` and `gh release create … --prerelease` commands. The dry run never publishes, tags, or creates releases.

## First publication

Both packages were published once by hand as `2.0.0-next.0`. Do this again only for a new package, because npm accepts a trusted publisher only for a package that exists.

An npm maintainer of the `@nitro-device-info` scope publishes from a clean local checkout of `v2` that already has the release setup. Use npm 11.5.1 or later: for example, Node 22.14+ with `npm install --global npm@11`, or a Node release that ships npm 11.

```sh
yarn install --immutable
(cd packages/nitro-ui && bun install --frozen-lockfile)
RELEASE_DRY_RUN=true yarn release:prepare   # builds and checks .release/*.tgz
npm publish .release/<archive>.tgz --access public --tag next --ignore-scripts   # once per package
```

Then configure the trusted publisher of the package as above. Later versions are published by the workflow.

npm also points `latest` at the first published version, even with `--tag next`. npm does not let you remove `latest`, so the workflow moves it to each new prerelease until a stable version is published.

## MCP server

`@nitro-device-info/mcp-server` (`packages/mcp-server`) has its own version line. The version PR bumps it only when a changeset names it, and it does not copy the React Native version to it. The workflow publishes it with the other packages, under the `next` tag, with its own tag `@nitro-device-info/mcp-server@<version>` and notes from `packages/mcp-server/CHANGELOG.md`.

The package does not exist on npm yet, so publish `2.0.0-next.0` by hand once, from a clean checkout of `v2` that includes this setup. Use npm 11.5.1 or later:

```sh
yarn install --immutable
(cd packages/nitro-ui && bun install --frozen-lockfile)
yarn workspace @nitro-device-info/mcp-server build
RELEASE_DRY_RUN=true yarn release:prepare   # packs and checks every package
npm publish .release/nitro-device-info-mcp-server-2.0.0-next.0.tgz --access public --tag next --ignore-scripts
```

Then configure its trusted publisher with repository `react-native-nitro-device-info`, workflow `release-next.yml`, and environment `npm`. The next server version (`2.0.0-next.1`) is the first one that the workflow publishes through OIDC. npm also points `latest` at `2.0.0-next.0`, as described in [First publication](#first-publication).

1.x users keep `@react-native-nitro-device-info/mcp-server`, which is released from `main`.

## Recover a partial release

Use **Re-run failed jobs** on the original workflow run. This keeps the original commit and archives. Recovery checks the registry archive hash before it creates a missing tag or GitHub Release. It does not publish an exact version again.

## Validate locally without publication

Install the workspace dependencies and Bun. Use Node 22.14+ with npm 11.5.1+. From the repository root:

```sh
RELEASE_DRY_RUN=true yarn release:prepare
yarn release:verify
yarn test:release
```

These commands write archives under the ignored `.release/` directory. They do not publish, create tags, or create GitHub Releases. `release:publish` runs only in the Actions publish job.
