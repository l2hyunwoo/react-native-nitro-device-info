---
description: "Nitro Device Info 문서 사이트를 로컬에서 실행하고 쪽을 추가하거나 고칩니다."
translationOf: contributing/documentation.md
sourceCommit: 2510f83b2ba9a2273320cc921befa8036fa3f6a3
---

# 문서 기여 {#contributing-to-documentation}

이 사이트는 VitePress로 만듭니다. 문서는 `docs/docs/`에, 메뉴와 사이트 설정은 `docs/.vitepress/site.mts`에 있습니다.

## 사이트 실행 {#run-the-site}

저장소 루트에서 다음 명령을 실행하세요.

```bash
cd docs
yarn install --immutable
yarn dev
```

VitePress가 출력하는 URL을 여세요. 주소에 base 경로인 `/react-native-nitro-device-info/`가 있어야 합니다.

프로덕션 사이트를 빌드하고 미리 보려면 같은 디렉터리에서 실행하세요.

```bash
yarn build
yarn preview
```

결과는 `doc_build/`에 있습니다. 번역, 링크, 제목 앵커가 하나라도 빠지면 빌드가 실패합니다.

## 문서 위치 선택 {#choose-the-right-page}

| 내용 | 위치 | 목적 |
| --- | --- | --- |
| 설치와 설정 | `guide/getting-started.md`, `guide/expo-setup.md` | 요구 사항, 명령, 동작 확인 |
| 첫 사용 예제 | `guide/quick-start.md` | 설치부터 사용까지의 짧은 절차 |
| 상태 변화에 반응하는 사용법 | `guide/react-hooks.md` | 갱신 시점, 초기값, 컴포넌트 패턴 |
| 정확한 API 동작 | `api/` | 시그니처, 단위, 플랫폼 동작, 오류 |
| 다른 라이브러리에서 옮기기 | `api/migration.md` | import 경로, 대응 관계, 호환성 예외 |
| 작업별 코드 | `examples/` | 가이드에 이어 사용할 예제 |

영어 경로는 `docs/docs/` 기준입니다. 한국어 대응 페이지는 `docs/docs/ko/` 아래의 같은 경로에 둡니다. 정적 자산은 공통 `docs/docs/public/`에 둡니다.

## 독자가 사용할 수 있는 예제 작성 {#write-examples-readers-can-use}

- import 경로를 명시하세요. 루트와 `/compat` API는 이름과 반환 타입이 다릅니다.
- JSX를 포함하는 코드에는 `tsx`를 사용하세요.
- 독립 예제에는 import 문을 포함하세요. 앞선 코드에 의존하는 조각은 표시하세요.
- 값을 읽을 수 없는 경우, 단위, 플랫폼 제한, Promise가 거부되는 경우를 설명하세요.
- 필요한 설정은 해당 코드보다 먼저 안내하세요.
- 일부러 넣은 타입 오류에는 표시를 하고, 존재하지 않는 멤버를 보여 주지 마세요.
- 성능 수치는 측정 조건과 함께 적으세요. 동기 API라는 이유만으로 빠르다고 쓰지 마세요.

패키지가 export하는 TypeScript 타입을 사용하세요. 시그니처는 [`DeviceInfo.nitro.ts`](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/packages/react-native-nitro-device-info/src/DeviceInfo.nitro.ts)에서 확인합니다. 플랫폼마다 어떻게 동작하는지는 Swift, Kotlin, 웹 코드를 읽어 보세요.

## 지원 여부 배지 관리 {#maintain-availability-badges}

새 API 절과 여러 속성을 묶은 표의 행에는 처음 나온 버전과 플랫폼을 알리는 배지가 필요합니다. 기존 `rp-badge` span을 사용하고, Markdown으로 내보내거나 MCP로 검색할 때도 문구가 남도록 span 안에 쓰세요.

배지의 뜻은 [배지 정의](/ko/api/#availability-badges)에 있습니다. `Unreleased`를 `Since v…`로 바꾸기 전에 그 버전이 npm에 있는지 확인하고 소스를 읽으세요. API가 선언되어 있어도 플랫폼 구현은 아직 없을 수 있으니 네이티브 코드도 확인해야 합니다.

대체 값을 돌려주던 플랫폼에서 실제 값을 돌려주게 됐다면 배지를 고치고 어느 릴리스부터 그런지 적으세요. API가 처음 나온 버전은 그대로 두세요. Swift, Kotlin, 웹 코드를 각각 확인해야 합니다.

## 페이지 추가 또는 수정 {#add-or-change-a-page}

1. 알맞은 콘텐츠 디렉터리에서 Markdown 파일을 만들거나 수정하세요.
2. 새 페이지는 `docs/.vitepress/site.mts`의 `groups`에 영어와 한국어 제목을 함께 추가하세요.
3. `/guide/quick-start` 같은 콘텐츠 루트 링크 또는 상대 Markdown 링크를 사용하세요. 한국어 페이지의 루트 링크는 `/ko/`로 시작합니다. 내부 링크에 배포 base를 반복하지 마세요.
4. 기존 페이지 경로와 제목 앵커는 되도록 유지하세요.
5. 관련 예제와 README가 영향을 받으면 함께 수정하세요.
6. 사이트를 빌드하고 미리 보세요. 바꾼 링크와 검색 결과를 확인하세요.

영어를 기준 문서로 유지합니다. 모든 영어 페이지에는 `ko/`의 한국어 대응 페이지가 있어야 합니다. 한국어 frontmatter의 `translationOf`와 `sourceCommit`으로 원문과 번역 기준 커밋을 기록하세요. API 이름, 명령, 타입, 수치, 단위, 반환값, 권한, 필수 조건과 예외를 원문과 대조하세요. 한국어 페이지의 명시적 제목 ID도 유지하세요. [한국어 문서 운영 안내](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/docs/I18N_PLAN.ko.md)를 참고하세요.

## AI가 읽는 문서 {#ai-readable-documentation}

사이트를 빌드하면 페이지 Markdown, `llms.txt`, `llms-full.txt`가 언어별로 생성됩니다.

MCP 서버에는 패키지를 빌드할 때 복사한 문서가 따로 들어 있습니다. 사이트를 공개해도 이미 npm에 배포한 MCP 패키지는 바뀌지 않으니, 문서를 바꿨다면 패키지를 다시 빌드하고 테스트하세요.

검색 결과에는 페이지 전체가 아니라 절 하나만 나올 수 있습니다. 그러니 절마다 필요한 API 이름, import 경로, 대체 값, 호환성 차이를 빠뜨리지 말고 적으세요.

라이브러리 패키지의 `docs/`에는 영어 `guide/`, `api/`, `examples/` 페이지가 들어 있습니다. `yarn prepare`가 링크를 상대 경로로 바꾸고 배지 마크업을 뺀 뒤 복사합니다. 수정은 `docs/docs/`에서만 하세요.

`yarn docs:versions`는 문서에 적힌 버전과 peer 범위를 `package.json`과 비교하며 CI에서 실행됩니다. 값을 갱신하려면 `yarn docs:versions --write`를 실행하세요.

`api/platform-support.md`의 표는 `packages/react-native-nitro-device-info/platform-support.json`에서 만듭니다. 이 파일을 바꾼 뒤 `yarn docs:platforms --write`를 실행하세요. CI가 둘을 비교합니다.

## 배포 {#deployment}

PR에서 `docs/**`를 바꾸면 워크플로가 사이트를 빌드하고 결과를 검토할 수 있게 올려 둡니다.

병합만으로는 사이트가 공개되지 않습니다. npm 배포가 성공하면 그 버전의 문서가 공개됩니다. 문서 수정을 먼저 공개하려면 [사이트 공개](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/main/docs/README-ko.md#사이트-공개)를 따르세요. 배포에 실패하면 [Actions 로그](https://github.com/l2hyunwoo/react-native-nitro-device-info/actions)와 GitHub Pages 설정을 확인하세요.
