# 패키지 릴리스

[English](RELEASING.md) | [한국어](RELEASING-ko.md)

`v2` 브랜치에서 2.x 패키지를 배포하는 관리자용 안내입니다.

- `@nitro-device-info/react-native`
- `@nitro-device-info/nitro-ui`

두 패키지는 같은 버전을 사용합니다. 2.x는 Changesets prerelease 모드(`.changeset/pre.json`, 태그 `next`)이므로 버전은 `2.0.0-next.N` 형식이고, npm에서는 `next` dist-tag로만 설치됩니다. 1.x 패키지 `react-native-nitro-device-info`는 `main`에서 다른 workflow로 배포합니다.

changeset 작성 방법은 [기여 안내](../CONTRIBUTING-ko.md#npm-배포)를 참고하세요.

## 배포 설정

- 저장소 설정에서 GitHub Actions의 PR 생성을 허용합니다. [Release (next) workflow](workflows/release-next.yml)는 Changesets로 `v2`의 버전 PR을 관리합니다.
- `npm` GitHub environment와 필요한 reviewer를 설정합니다. 배포 브랜치에 `v2`가 포함되어야 합니다. 그렇지 않으면 publish job이 시작되지 않습니다.
- 패키지마다 [trusted publisher](https://docs.npmjs.com/trusted-publishers/)를 owner `l2hyunwoo`, repository `react-native-nitro-device-info`, workflow `release-next.yml`, environment `npm`으로 설정합니다. npm은 이미 존재하는 패키지에만 trusted publisher를 허용하므로 [최초 배포](#최초-배포)를 먼저 합니다.
- publish job은 Node 22.14 이상, npm 11.5.1 이상과 `id-token: write`를 사용합니다. 장기 `NPM_TOKEN` 없이 OIDC와 provenance로 배포합니다.

## 릴리스 순서

1. `@nitro-device-info/react-native` changeset이 있는 PR을 병합합니다. PR마다 dry run이 실행됩니다(아래 참고).
2. `v2`에 push되면 **chore(release): version packages (next)** PR이 생성되거나 갱신됩니다. 이 PR은 prerelease 번호를 올리고, 버전을 `@nitro-device-info/nitro-ui`에 복사하고, `packages/react-native/CHANGELOG.md`를 갱신합니다.
3. 버전 PR을 검토하고 병합합니다.
4. 병합 push에는 남은 changeset이 없고 미배포 버전이 있습니다. 이때 workflow가 전체 CI를 실행하고, 두 패키지를 빌드·패킹한 뒤 검사한 archive를 배포합니다.
   - `npm publish <archive> --provenance --access public --tag next`
   - Git 태그 `<package-name>@<version>`
   - `gh release create <tag> --prerelease`(본문은 해당 버전의 CHANGELOG 섹션)

배포 조건은 `v2` push, 남은 changeset 없음, clean checkout에서 만든 archive입니다. 배포 중인 실행은 concurrency로 취소되지 않습니다.

## PR dry run

`v2` 대상 PR에서는 **Dry Run** job이 checkout 안에서 남은 changeset을 적용합니다(`yarn version-packages`). 그다음 두 패키지를 빌드하고, NitroUI에 nitrogen을 실행하고, archive를 패킹·검사하고, `yarn test:release`를 실행합니다. 로그에 예정된 `npm publish … --tag next`와 `gh release create … --prerelease` 명령이 표시됩니다. dry run은 배포·태그·릴리스를 만들지 않습니다.

## 최초 배포

두 패키지는 `2.0.0-next.0`으로 한 번 직접 배포했습니다. npm은 이미 있는 패키지에만 trusted publisher를 허용하므로, 이 절차는 새 패키지를 추가할 때만 다시 합니다.

`@nitro-device-info` scope의 npm 관리자가 배포 설정이 들어간 `v2`의 깨끗한 로컬 checkout에서 배포합니다. npm은 11.5.1 이상을 사용합니다. 예를 들어 Node 22.14 이상에서 `npm install --global npm@11`을 실행하거나, npm 11이 포함된 Node를 사용합니다.

```sh
yarn install --immutable
(cd packages/nitro-ui && bun install --frozen-lockfile)
RELEASE_DRY_RUN=true yarn release:prepare   # .release/*.tgz 빌드·검사
npm publish .release/<archive>.tgz --access public --tag next --ignore-scripts   # 패키지마다 한 번
```

그다음 해당 패키지의 trusted publisher를 위와 같이 설정합니다. 이후 버전은 workflow가 배포합니다.

`--tag next`로 배포해도 npm은 첫 배포 버전에 `latest`도 붙입니다. npm은 `latest`를 지울 수 없게 하므로, 정식 버전을 배포할 때까지 `latest`는 prerelease를 가리킵니다.

## MCP 서버

`@nitro-device-info/mcp-server`(`packages/mcp-server`)는 `private`이고 아직 `v2`에서 배포하지 않습니다. CI는 이 패키지의 타입 검사·빌드·테스트를 실행합니다. 이 패키지는 버전이 따로 움직이지만, 릴리스 스크립트는 버전을 공유하는 두 패키지만 배포합니다. 배포하려면 다음 작업이 필요합니다.

1. `"private": true`를 지우고, 버전과 changelog를 따로 갖도록 릴리스 스크립트에 추가하거나 별도로 배포합니다.
2. 위 절차로 첫 버전을 직접 배포한 다음 trusted publisher를 설정합니다.

1.x 사용자는 `main`에서 배포하는 `@react-native-nitro-device-info/mcp-server`를 계속 사용합니다.

## 일부만 배포된 릴리스 복구

원래 workflow 실행에서 **Re-run failed jobs**를 사용합니다. 원래 커밋과 archive가 유지됩니다. 복구는 누락된 태그나 GitHub Release를 만들기 전에 registry archive 해시를 확인하며, 이미 배포된 버전을 다시 배포하지 않습니다.

## 배포 없이 로컬 검증

workspace 의존성과 Bun을 설치하고 Node 22.14 이상, npm 11.5.1 이상을 사용합니다. 저장소 루트에서 실행합니다.

```sh
RELEASE_DRY_RUN=true yarn release:prepare
yarn release:verify
yarn test:release
```

이 명령은 ignore된 `.release/`에 archive를 만들며 배포·태그·GitHub Release를 만들지 않습니다. `release:publish`는 Actions publish job에서만 실행됩니다.
