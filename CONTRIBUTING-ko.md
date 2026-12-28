# 기여 안내

[English](CONTRIBUTING.md) | **한국어**

작고 큰 기여를 모두 환영합니다. 프로젝트에 참여할 때 서로 존중해 주세요. 기여 전에 [행동 강령](CODE_OF_CONDUCT-ko.md)을 읽어 주세요.

## 개발 절차

이 문서는 `v2` 브랜치에 맞춘 안내입니다. 1.x를 고치려면 `main` 브랜치와 [그 안내](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/CONTRIBUTING-ko.md)를 사용하세요.

저장소에는 다음 폴더가 있습니다.

| 폴더 | 내용 | 설치 도구 |
| --- | --- | --- |
| `packages/core` | 두 라이브러리가 함께 쓰는 TypeScript, Swift, Kotlin 코드. 배포하지 않습니다. | 설치할 것 없음 |
| `packages/react-native` | `@nitro-device-info/react-native` | Yarn |
| `packages/nitro-ui` | `@nitro-device-info/nitro-ui` | Bun |
| `packages/mcp-server` | `@nitro-device-info/mcp-server` | Yarn |
| `example/showcase` | React Native 예제 앱 | Yarn |
| `example-nitro-ui` | NitroUI 예제 앱 | Bun |
| `docs` | 문서 사이트 | Yarn(lockfile이 따로 있음) |

`docs`를 뺀 Yarn 폴더는 [Yarn workspaces](https://yarnpkg.com/features/workspaces)로 관리합니다.

[`.nvmrc`](.nvmrc)에 지정한 Node.js 버전을 설치하세요. 루트에서 의존성을 설치합니다.

```sh
yarn
```

> Yarn workspaces에 의존하므로 별도로 마이그레이션하지 않고 npm으로 개발할 수는 없습니다.

프로젝트는 Nitro Modules를 사용합니다. 구조가 익숙하지 않다면 [Nitro Modules 문서](https://nitro.margelo.com/)를 먼저 읽으세요.

예제 앱을 빌드하려면 [Nitrogen](https://nitro.margelo.com/docs/nitrogen)으로 네이티브 바인딩을 생성해야 합니다. 다음 경우에 실행하세요.

- `*.nitro.ts` 파일을 바꿨을 때
- 처음 실행할 때(생성 파일은 저장소에 커밋하지 않음)

React Native 패키지의 바인딩은 저장소 루트에서 생성합니다.

```sh
yarn nitrogen
```

NitroUI 패키지의 바인딩은 [Bun](https://bun.sh/)을 설치한 뒤 다음 명령으로 생성합니다.

```sh
(cd packages/nitro-ui && bun install --frozen-lockfile && bun run specs)
```

### 공유 코드 수정

`packages/react-native`와 `packages/nitro-ui`에는 `packages/core` 코드의 사본이 들어 있습니다. 사본이 아니라 `packages/core`의 코드를 고치세요. 그다음 사본을 갱신하고 함께 커밋합니다.

```sh
yarn materialize
```

`*.nitro.ts` 파일을 고쳤다면 `yarn materialize`를 먼저 실행한 뒤 Nitrogen을 실행하세요. Nitrogen은 사본을 읽습니다.

사본이 원본과 다르면 CI가 실패합니다. `src/host.ts`와 `src/compat/`처럼 한 패키지에만 있는 파일도 있습니다. 목록은 [`scripts/materialize.mjs`](scripts/materialize.mjs)에 있습니다.

### 예제 앱

React Native에서는 [Showcase 앱](example/showcase/README-ko.md)으로 변경을 테스트하세요. 이 앱은 로컬 라이브러리를 사용합니다. JavaScript 변경은 다시 빌드하지 않아도 반영되지만 네이티브 변경은 다시 빌드해야 합니다.

네이티브 코드를 편집하려면 다음 프로젝트를 여세요.

- **iOS**: `example/showcase`에서 `yarn react-native spm --yes`를 실행한 뒤 Xcode에서 `example/showcase/ios/NitroDeviceInfoExample.xcodeproj`를 엽니다. 라이브러리 소스는 `Package Dependencies > NitroDeviceInfo`에 있습니다.
- **Android**: Android Studio에서 `example/showcase/android`를 엽니다. `Android` 아래의 `nitro-device-info_react-native`에서 소스를 찾을 수 있습니다.

아래 명령은 따로 적지 않으면 저장소 루트에서 실행합니다.

### Showcase 앱 실행

Metro와 앱을 실행하세요.

```sh
# Start Metro bundler
yarn showcase start

# Run on Android
yarn showcase android

# Run on iOS (set up the Swift packages first)
(cd example/showcase && yarn react-native spm --yes)
yarn showcase ios
```

New Architecture 실행 여부는 Metro 로그에서 확인할 수 있습니다.

```sh
Running "NitroDeviceInfoExample" with {"fabric":true,"initialProps":{"concurrentRoot":true},"rootTag":1}
```

`"fabric":true`와 `"concurrentRoot":true`를 확인하세요.

### NitroUI 앱 실행

이 앱은 설치할 때 라이브러리를 복사합니다. 먼저 [위의 방법](#개발-절차)으로 NitroUI 패키지의 바인딩을 생성한 뒤 실행하세요.

```sh
(cd example-nitro-ui && bun install --frozen-lockfile)

# Run on Android
(cd example-nitro-ui && bun run android)

# Run on iOS
(cd example-nitro-ui && bun run ios)
```

라이브러리를 고친 뒤에는 `example-nitro-ui`에서 `bun install --frozen-lockfile`을 다시 실행해야 바뀐 코드가 복사됩니다.

### 검사

TypeScript와 oxlint 검사를 실행하세요.

```sh
yarn typecheck
yarn lint
```

지원하는 린트 자동 수정을 적용할 수 있습니다.

```sh
yarn lint --fix
```

변경에 필요한 테스트를 추가하고 단위 테스트를 실행하세요.

```sh
yarn test
```

라이브러리, 의존성, CI/Jest 설정 변경 시 CI가 React Native 패키지의 Jest 테스트를 실행합니다. 이 테스트만 실행하려면 `yarn workspace @nitro-device-info/react-native test --runInBand`를 쓰세요. 루트 `yarn test`는 MCP 테스트도 실행합니다. 기기 하네스 테스트에는 전용 실행기가 필요합니다.

웹 빌드는 `yarn prepare`를 실행한 뒤 패키지를 묶어서 테스트합니다. CI도 같은 명령을 실행합니다.

```sh
npm pack ./packages/react-native --ignore-scripts --pack-destination ./packages/react-native
yarn test:web
```

훅, `/compat`, 웹 진입점, 서버 렌더링을 검사합니다.

CI 워크플로를 바꿨다면 `actionlint .github/workflows/ci.yml`로 문법을 검사하고, 바꾼 패키지가 경로 필터에 들어 있는지 확인하세요. 모르는 runner 이름이라는 메시지는 무시해도 됩니다.

### Android Harness 포트 복구

Showcase 앱은 앱을 실행할 때마다 ADB reverse 터널을 복구하도록 Harness 1.6을 패치해서 씁니다. 이 동작을 검사하려면 실행 중인 Android 에뮬레이터에 Showcase의 debug APK를 설치한 뒤 다음 명령을 실행하세요.

```sh
yarn test:harness:android:reconnect showcase emulator-5554
```

`emulator-5554`는 `adb devices`에 나온 에뮬레이터 이름으로 바꾸세요. 테스트하는 동안 다른 도구가 ADB 서버를 끄지 않게 하세요. CI는 이 검사를 실행하지 않습니다. 패치를 제거할 조건은 [영어 안내](CONTRIBUTING.md#android-harness-port-recovery)에 있습니다.

### 기기 증명(device attestation)

기기 증명 라이브러리는 [react-native-nitro-device-integrity](https://github.com/l2hyunwoo/react-native-nitro-device-integrity) 저장소에 있습니다. 이 라이브러리의 변경은 그 저장소로 보내 주세요.

### 커밋 메시지 규칙

[Conventional Commits](https://www.conventionalcommits.org/en)를 따릅니다.

- `fix`: 버그 수정
- `feat`: 새 기능
- `refactor`: 코드 구조 개선
- `docs`: 문서 변경
- `test`: 테스트 추가·수정
- `chore`: 도구와 CI 설정 변경

제목 한 줄로 작성하고 명시적으로 요청하지 않은 본문은 비우세요. 커밋 훅이 형식을 검사합니다.

### 린트와 테스트

[TypeScript](https://www.typescriptlang.org/)로 타입을, oxlint로 린트 통과 여부를 검사합니다. [Prettier](https://prettier.io/)로 형식을 맞추고 [Jest](https://jestjs.io/)로 단위 테스트를 실행합니다. 보조 명령 `yarn lint:eslint`의 알려진 설정 제한은 `AGENTS.md`를 참고하세요.

pre-commit 훅은 stage한 JavaScript·TypeScript를 린트하고 commit-msg 훅은 커밋 제목을 검사합니다. 변경을 제출하기 전에 필요한 테스트를 별도로 실행하세요.

### npm 배포

2.x는 `v2` 브랜치에서 패키지 세 개를 배포합니다. `@nitro-device-info/react-native`와 `@nitro-device-info/nitro-ui`는 같은 버전을 사용하고, `@nitro-device-info/mcp-server`는 버전이 따로 있습니다. 모두 [Changesets](.changeset/config.json) prerelease 모드(`next` 태그, `2.0.0-next.N`)로 관리합니다. 예제와 private 루트는 배포 대상에서 제외합니다.

사용자가 확인할 수 있는 변경에는 `yarn changeset`을 실행하세요. 두 라이브러리의 변경에는 `@nitro-device-info/react-native`를, MCP 서버의 변경에는 `@nitro-device-info/mcp-server`를 선택하고 변경 수준과 내용을 작성합니다. `@nitro-device-info/nitro-ui`는 Changesets가 인식하지 않는 Bun 패키지이며 `yarn version-packages`가 버전을 복사합니다.

Release (next) workflow가 `v2`에서 버전 PR을 만들고, 이 PR을 병합하면 새 버전이 `next` dist-tag로 배포됩니다. 설정, 최초 배포, dry run, 실패 복구는 [관리자 릴리스 안내](.github/RELEASING-ko.md)를 참고하세요.

### 스크립트

- `yarn`: 의존성 설치
- `yarn typecheck`: TypeScript 타입 검사
- `yarn lint`: oxlint 검사
- `yarn lint:eslint`: 보조 ESLint 검사
- `yarn test`: Jest 단위 테스트
- `yarn nitrogen`: `.nitro.ts` 파일에서 React Native 패키지의 네이티브 바인딩 생성
- `yarn materialize`: `packages/core`의 코드를 두 라이브러리에 복사
- `yarn prepare`: React Native 패키지 빌드
- `yarn test:web`: 묶은 React Native 패키지의 웹 빌드 검사
- `yarn test:release`: 패키지 빌드 후 릴리스 로직과 패킹 결과 검사(npm 11.5.1 이상 필요)
- `yarn changeset`: 영향받는 패키지와 버전 변경 수준 기록
- `yarn version-packages`: 대기 중인 changeset을 로컬에 적용해 검토
- `yarn release:prepare` / `yarn release:verify`: 배포 없이 로컬 릴리스 archive 준비·검사
- `yarn showcase <command>`: Showcase 실행(start/ios/android)

### PR 제출

> 처음 PR을 제출한다면 무료 강좌 [How to Contribute to an Open Source Project on GitHub](https://app.egghead.io/playlists/how-to-contribute-to-an-open-source-project-on-github)를 참고하세요.

- 하나의 변경에 집중한 작은 PR을 권장합니다.
- 린트와 테스트 통과 여부를 확인하세요.
- 문서 표시를 검토하세요.
- PR 템플릿을 따르세요.
- API나 구현을 바꾸는 PR은 먼저 이슈로 관리자와 논의하세요.

## 문서와 번역

`docs/docs/`의 영어 페이지는 `docs/docs/ko/`에 한국어 대응 페이지를 둡니다. 동작을 바꾸면 API 이름, 단위, 권한, 예외를 유지하며 두 언어를 함께 갱신하세요. `translationOf`, `sourceCommit`, 명시적 제목 ID도 갱신하세요. 새 페이지는 `docs/.vitepress/site.mts`에 두 언어의 제목을 추가하세요. [문서 개발](docs/README-ko.md)과 [한국어 번역 관리](docs/I18N_PLAN.ko.md)를 참고하세요.
