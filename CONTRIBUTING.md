# Contributing

[English](CONTRIBUTING.md) | [한국어](CONTRIBUTING-ko.md)

Contributions are always welcome, no matter how large or small!

We want this community to be friendly and respectful to each other. Please follow it in all your interactions with the project. Before contributing, please read the [code of conduct](./CODE_OF_CONDUCT.md).

## Development workflow

This guide is for the `v2` branch. To change 1.x, use the `main` branch and [its guide](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/CONTRIBUTING.md).

This repository contains:

| Directory | Contents | Installed with |
| --- | --- | --- |
| `packages/core` | TypeScript, Swift, and Kotlin code that both libraries share. It is not published. | Nothing to install |
| `packages/react-native` | `@nitro-device-info/react-native` | Yarn |
| `packages/nitro-ui` | `@nitro-device-info/nitro-ui` | Bun |
| `packages/mcp-server` | `@nitro-device-info/mcp-server` | Yarn |
| `example/showcase` | React Native example app | Yarn |
| `example-nitro-ui` | NitroUI example app | Bun |
| `docs` | Documentation site | Yarn, with its own lockfile |

The directories that use Yarn, except `docs`, are [Yarn workspaces](https://yarnpkg.com/features/workspaces).

To get started with the project, make sure you have the correct version of [Node.js](https://nodejs.org/) installed. See the [`.nvmrc`](./.nvmrc) file for the version used in this project.

Run `yarn` in the root directory to install the dependencies of the workspaces:

```sh
yarn
```

> Since the project relies on Yarn workspaces, you cannot use [`npm`](https://github.com/npm/cli) for development without manually migrating.

This project uses Nitro Modules. If you're not familiar with how Nitro works, make sure to check the [Nitro Modules Docs](https://nitro.margelo.com/).

You need to run [Nitrogen](https://nitro.margelo.com/docs/nitrogen) to generate the boilerplate code required for this project. The example apps will not build without this step.

Run **Nitrogen** in following cases:

- When you make changes to any `*.nitro.ts` files.
- When running the project for the first time (since the generated files are not committed to the repository).

For the React Native package, run this command in the root directory:

```sh
yarn nitrogen
```

For the NitroUI package, install [Bun](https://bun.sh/) and run:

```sh
(cd packages/nitro-ui && bun install --frozen-lockfile && bun run specs)
```

### Changing the shared code

`packages/react-native` and `packages/nitro-ui` have copies of the code in `packages/core`. Change the code in `packages/core`, not in the copies. Then update the copies, and commit them with your change:

```sh
yarn materialize
```

If you changed a `*.nitro.ts` file, run `yarn materialize` before Nitrogen, because Nitrogen reads the copies.

CI fails when a copy differs. A few files belong to one package only, such as `src/host.ts` and `src/compat/`. [`scripts/materialize.mjs`](scripts/materialize.mjs) lists them.

### Example apps

Use the [showcase app](example/showcase/README.md) to test your changes in React Native. It uses the local version of the library. JavaScript changes appear without a rebuild, but native changes need one.

If you want to use Android Studio or Xcode to edit the native code:

- **iOS**: Run `yarn react-native spm --yes` in `example/showcase`, then open `example/showcase/ios/NitroDeviceInfoExample.xcodeproj` in Xcode
  - Find library source files at `Package Dependencies > NitroDeviceInfo`
- **Android**: Open `example/showcase/android` in Android Studio
  - Find library source files at `nitro-device-info_react-native` under `Android`

You can use various commands from the root directory to work with the project.

### Running the Showcase App

To start the Metro bundler and run the showcase app:

```sh
# Start Metro bundler
yarn showcase start

# Run on Android
yarn showcase android

# Run on iOS (set up the Swift packages first)
(cd example/showcase && yarn react-native spm --yes)
yarn showcase ios
```

To confirm that the app is running with the new architecture, check the Metro logs for a message like this:

```sh
Running "NitroDeviceInfoExample" with {"fabric":true,"initialProps":{"concurrentRoot":true},"rootTag":1}
```

Note the `"fabric":true` and `"concurrentRoot":true` properties.

### Running the NitroUI app

The app copies the library when you install it, so generate the code of the NitroUI package [as above](#development-workflow) first. Then run:

```sh
(cd example-nitro-ui && bun install --frozen-lockfile)

# Run on Android
(cd example-nitro-ui && bun run android)

# Run on iOS
(cd example-nitro-ui && bun run ios)
```

After you change the library, run `bun install --frozen-lockfile` again in `example-nitro-ui` to copy the new code.

### Checks

Make sure your code passes TypeScript and oxlint. Run the following to verify:

```sh
yarn typecheck
yarn lint
```

To apply supported lint fixes, run the following:

```sh
yarn lint --fix
```

Remember to add tests for your change if possible. Run the unit tests by:

```sh
yarn test
```

CI runs the Jest suite of the React Native package for library, dependency, and CI/Jest configuration changes. Run it alone with `yarn workspace @nitro-device-info/react-native test --runInBand`. Root `yarn test` also runs the MCP server suite; device harness suites require their own runner.

After `yarn prepare`, test the web build with the packed package. CI runs the same commands:

```sh
npm pack ./packages/react-native --ignore-scripts --pack-destination ./packages/react-native
yarn test:web
```

This checks hooks, `/compat`, the web entry, and server rendering.

If you change a CI workflow, check it with `actionlint .github/workflows/ci.yml`, and check that the path filters cover the packages that you changed. You can ignore its messages about unknown runner labels.

### Android Harness port recovery

The showcase app patches Harness 1.6 to restore ADB reverse tunnels before each app launch, including retries.
An ADB reconnect can remove these tunnels while Metro remains healthy.
Without restoration, restarting the app can fail with "The app did not request its Metro bundle after 3 launch attempts".
The deprecated `withRnHarness` Metro wrapper does not restore these connections.

Build and install the debug APK of the showcase app on a running Android emulator before running this regression:

```sh
yarn test:harness:android:reconnect showcase emulator-5554
```

Replace `emulator-5554` with the serial from `adb devices`.
The regression removes only that emulator's Metro tunnel after the first passing test file.
It then runs the remaining files with process resets enabled.
It does not restart the shared ADB server or select a physical device.
Keep other tools from stopping the ADB server during tests: a shutdown can still interrupt an active ADB command.
Remove the Yarn patch when an upstream version restores the tunnels on every launch and passes this regression.
CI does not run these device suites.

### Device attestation

The device attestation library is in another repository, [react-native-nitro-device-integrity](https://github.com/l2hyunwoo/react-native-nitro-device-integrity). Send changes to it there.

### Commit message convention

We follow the [conventional commits specification](https://www.conventionalcommits.org/en) for our commit messages:

- `fix`: bug fixes, e.g. fix crash due to deprecated method.
- `feat`: new features, e.g. add new method to the module.
- `refactor`: code refactor, e.g. migrate from class components to hooks.
- `docs`: changes into documentation, e.g. add usage example for the module.
- `test`: adding or updating tests, e.g. add integration tests using detox.
- `chore`: tooling changes, e.g. change CI config.

Our pre-commit hooks verify that your commit message matches this format when committing.

### Linting and tests

[ESLint](https://eslint.org/), [Prettier](https://prettier.io/), [TypeScript](https://www.typescriptlang.org/)

We use TypeScript for type checking, oxlint for the lint gate, Prettier for formatting, and Jest for unit tests. `yarn lint:eslint` is an auxiliary command; see `AGENTS.md` for its known configuration limitations.

The pre-commit hook lints staged JavaScript and TypeScript files. The commit-msg hook checks the commit subject. Run the relevant tests separately before submitting a change.

### Publishing to npm

2.x publishes three packages from the `v2` branch. `@nitro-device-info/react-native` and `@nitro-device-info/nitro-ui` share one version. `@nitro-device-info/mcp-server` has its own version. All are in [Changesets](.changeset/config.json) prerelease mode with the `next` tag (`2.0.0-next.N`). Examples and the private root are excluded.

Run `yarn changeset` with a user-visible change. Select `@nitro-device-info/react-native` for a change in either library, and `@nitro-device-info/mcp-server` for a change in the MCP server. Choose the bump, and describe the change. `@nitro-device-info/nitro-ui` is a Bun package that Changesets does not see; `yarn version-packages` copies the version to it.

The Release (next) workflow creates a version PR on `v2`, and merging it publishes the new versions with the `next` dist-tag. See the [maintainer release guide](.github/RELEASING.md) for setup, the first publication, dry runs, and recovery.

### Scripts

The `package.json` file contains various scripts for common tasks:

- `yarn`: setup project by installing dependencies.
- `yarn typecheck`: type-check files with TypeScript.
- `yarn lint`: lint files with oxlint (fast Rust-based linter).
- `yarn lint:eslint`: lint files with ESLint (alternative linter).
- `yarn test`: run unit tests with Jest.
- `yarn nitrogen`: generate native bindings of the React Native package from `.nitro.ts` files.
- `yarn materialize`: copy `packages/core` into both libraries.
- `yarn prepare`: build the React Native package.
- `yarn test:web`: test the web build of the packed React Native package.
- `yarn test:release`: test release logic and packed artifacts after building the packages (npm 11.5.1+ required).
- `yarn changeset`: describe the affected packages and version bumps.
- `yarn version-packages`: apply pending changesets locally for review.
- `yarn release:prepare` / `yarn release:verify`: prepare and check local release archives without publishing.
- `yarn showcase <command>`: run showcase app commands (start/ios/android).

### Sending a pull request

> **Working on your first pull request?** You can learn how from this _free_ series: [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github).

When you're sending a pull request:

- Prefer small pull requests focused on one change.
- Verify that linters and tests are passing.
- Review the documentation to make sure it looks good.
- Follow the pull request template when opening a pull request.
- For pull requests that change the API or implementation, discuss with maintainers first by opening an issue.

## Documentation and translations

English site pages in `docs/docs/` have Korean counterparts under `docs/docs/ko/`. Update both when behavior changes, preserving API names, units, permissions, and exceptions. Keep `translationOf`, `sourceCommit`, and explicit heading IDs current. For new pages, add both titles to `docs/.vitepress/site.mts`. See [documentation development](docs/README.md) and [Korean translation maintenance](docs/I18N_PLAN.ko.md).
