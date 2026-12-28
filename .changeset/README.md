# Changesets

2.x is in prerelease mode (`pre.json`, tag `next`). Run `yarn changeset` for user-visible changes and select a package with a bump: `@nitro-device-info/react-native` for either library, or `@nitro-device-info/mcp-server` for the MCP server.

`@nitro-device-info/nitro-ui` is a Bun package outside the Yarn workspace, so Changesets does not see it. `yarn version-packages` copies the React Native package version to it, and these two packages are released together with the same version and changelog. Examples and the private root are excluded from releases.

See [contribution guidelines](../CONTRIBUTING.md#publishing-to-npm) and the [maintainer release guide](../.github/RELEASING.md). [한국어 기여 안내](../CONTRIBUTING-ko.md#npm-배포)와 [릴리스 안내](../.github/RELEASING-ko.md)도 제공합니다.
