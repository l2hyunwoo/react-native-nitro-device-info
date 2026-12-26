# 문서 개발

[English](README.md) | **한국어**

사이트는 VitePress를 사용합니다. CI에서 사용하는 버전은 `docs/yarn.lock`으로 고정합니다.

## 로컬 실행

레포지터리 루트에서 실행하세요.

```bash
cd docs
yarn install --immutable
yarn dev
```

VitePress가 출력하는 URL을 사용하세요. 사이트 base 경로는 `/react-native-nitro-device-info/`이며 한국어 홈은 그 아래 `ko/`입니다.

```bash
# From docs/
yarn build
yarn preview
```

프로덕션 빌드 결과는 레포지터리 루트 기준 `docs/doc_build/`에 생성됩니다. 빌드 오류를 해결하려고 출력 파일을 편집하거나 lockfile을 삭제하지 마세요.

## 소스 구조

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

영어 페이지는 콘텐츠 루트에, 한국어 대응 페이지는 `docs/docs/ko/`의 같은 경로에 둡니다. 이미지 등 정적 자산은 공통 `public/`을 사용합니다. [한국어 문서 운영 안내](I18N_PLAN.ko.md)를 참고하세요.

## 편집과 검증

1. `docs/docs/`의 영어 원문과 `docs/docs/ko/`의 대응 페이지를 편집하세요.
2. 새 페이지라면 `.vitepress/site.mts`의 `groups`에 두 언어의 제목을 추가하세요.
3. API 예제를 소스 인터페이스와 플랫폼 구현에 대조하세요. 필요하면 영어·한국어 README도 갱신하세요.
4. `yarn build`, `yarn preview`를 실행하세요.
5. 경로, 제목 링크, 언어 전환, 검색 결과, 예제를 확인하세요.

웹사이트에는 npm에 배포된 버전의 문서가 표시되므로, 병합한 변경은 다음 릴리스 뒤에 나타납니다. 네이티브 속성·동기 메서드·Promise 메서드와 `/compat`에서 import하는 API를 구별하세요. 전체 TypeScript 인터페이스를 Markdown에 중복 관리하지 마세요.

`yarn build`는 페이지 Markdown, `llms.txt`, `llms-full.txt`도 언어별로 만들고 번역, 링크, 제목 앵커, 이미지를 검사합니다.

## MCP 문서 모음

MCP 패키지는 빌드할 때 API 명세, 영어·한국어 사이트 Markdown, 루트 README를 포함합니다. 문서를 바꿨다면 레포지터리 루트에서 다시 빌드하세요.

```bash
yarn workspace @react-native-nitro-device-info/mcp-server build
yarn workspace @react-native-nitro-device-info/mcp-server test --runInBand
```

MCP 문서는 릴리스 시점의 스냅샷이며 웹사이트를 실시간으로 가져오지 않습니다. 문서 사이트 배포만으로 기존 MCP 패키지가 갱신되지는 않습니다.

## 배포

워크플로는 `.github/workflows/docs-validation.yml`과 `.github/workflows/docs-deploy.yml`입니다. `yarn install --immutable`로 설치한 뒤 사이트를 빌드하고 `docs/doc_build/`를 사용합니다.

배포에 실패하면 의존성을 바꾸거나 로컬 재빌드를 하기 전에 GitHub Actions 로그를 확인하세요.

### 사이트 공개

PR과 병합에서는 사이트를 빌드하고 검사하기만 합니다. 공개 사이트는 npm에 버전을 배포할 때 바뀝니다.

- `/react-native-nitro-device-info/`에는 `react-native-nitro-device-info`의 `latest` 버전 문서가 표시됩니다.
- `/react-native-nitro-device-info/next/`에는 `@nitro-device-info/react-native`의 `next` 버전 문서가 표시됩니다.

npm 배포가 성공하면 릴리스 워크플로가 `main`의 `docs-deploy.yml`을 시작합니다. 두 문서를 각각의 릴리스 태그에서 빌드하므로, 릴리스 뒤에 병합한 문서는 다음 릴리스 때 공개됩니다. 배포에 실패하면 사이트는 바뀌지 않습니다.

다음 릴리스 전에 문서 수정을 공개하려면 다음과 같이 합니다.

1. 수정을 `main`에 병합합니다. 사전 배포판 문서는 `v2`에 병합합니다. 그래야 다음 버전에도 수정이 남습니다.
2. 해당 커밋만 배포된 버전의 `docs/v<버전>` 브랜치로 옮깁니다. GitHub에 브랜치가 이미 있으면 새로 만들지 말고 `git switch "docs/v$version"`을 사용합니다.

   ```sh
   git fetch origin --tags
   version=$(npm view react-native-nitro-device-info dist-tags.latest)
   git switch --no-track -c "docs/v$version" "react-native-nitro-device-info@$version"
   git cherry-pick -x <커밋>
   git push origin "docs/v$version"
   ```

   사전 배포판 문서는 사전 배포 버전과 그 태그를 사용합니다.

   ```sh
   version=$(npm view @nitro-device-info/react-native dist-tags.next)
   git switch --no-track -c "docs/v$version" "@nitro-device-info/react-native@$version"
   ```

3. 워크플로를 시작합니다. 태그 대신 `docs/v<버전>` 브랜치를 사용합니다.

   ```sh
   gh workflow run docs-deploy.yml --ref main
   ```

이 브랜치에서는 `docs/`만 바꿀 수 있습니다. 다른 파일이 바뀌면 워크플로가 중단됩니다. 다음 릴리스에는 새 태그가 있으므로 이 브랜치는 더 이상 쓰이지 않습니다.
