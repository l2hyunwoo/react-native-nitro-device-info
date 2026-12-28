# @nitro-device-info/mcp-server

[English](README.md) | **한국어**

> 2.x용 사전 배포 버전이므로 `next` 태그로 설치하세요. 프로젝트가 1.x를 쓴다면 `@react-native-nitro-device-info/mcp-server`를 사용하세요.

이 MCP(Model Context Protocol) 서버를 연결하면 Claude, Cursor, Copilot 같은 AI 도구가 프로젝트에서 작업하면서 [Nitro Device Info 2.x](https://github.com/l2hyunwoo/react-native-nitro-device-info/blob/v2/README-ko.md)의 문서와 API 정보를 찾아볼 수 있습니다.

Node.js 20.0.0 이상, npm 10.0.0 이상, MCP를 지원하는 AI 도구가 필요합니다.

## 빠른 설정(권장)

React Native 프로젝트에서 `init`을 실행하면 Cursor와 Claude Code에 서버를 연결합니다.

이미 있는 파일을 JSON으로 읽을 수 없으면(주석이나 끝 쉼표가 있을 때) `init`은 그 파일을 바꾸지 않습니다. 대신 추가할 설정을 터미널에 보여 주니 직접 넣으세요.

```bash
cd your-react-native-project
npx @nitro-device-info/mcp-server@next init
```

다음 두 파일을 만듭니다. 파일이 이미 있고 올바른 JSON이면 그 파일에 서버 설정을 추가합니다.

- `.cursor/mcp.json`: Cursor
- `.mcp.json`: Claude Code

편집기를 재시작한 뒤 [서버가 동작하는지 확인](#동작-확인)하세요.

## 직접 설치

빠른 설정은 npx로 서버를 실행합니다. 서버를 직접 실행할 수도 있습니다.

### npx 사용

따로 설치할 것은 없습니다. npx는 `next` 태그가 가리키는 버전을 실행합니다. AI 도구가 다음 명령을 실행하도록 설정하세요.

```bash
npx @nitro-device-info/mcp-server@next
```

### 전역 설치

```bash
npm install -g @nitro-device-info/mcp-server@next
```

설치한 뒤 다음 명령으로 실행합니다.

```bash
nitro-device-info-mcp
```

## 직접 설정

### Claude Desktop

설정 파일을 여세요. 없으면 만드세요.

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

서버를 추가합니다.

```json
{
  "mcpServers": {
    "nitro-device-info": {
      "command": "npx",
      "args": ["@nitro-device-info/mcp-server@next"]
    }
  }
}
```

파일을 저장하고 Claude Desktop을 완전히 종료한 뒤(macOS는 Cmd+Q) 다시 실행하세요.

### Cursor IDE

프로젝트 루트에 `.cursor/mcp.json`을 만드세요.

```json
{
  "mcpServers": {
    "nitro-device-info": {
      "command": "npx",
      "args": ["@nitro-device-info/mcp-server@next"]
    }
  }
}
```

### 다른 MCP 클라이언트

stdio 전송을 지원하는 다른 클라이언트에서는 이렇게 설정합니다.

```json
{
  "command": "npx",
  "args": ["@nitro-device-info/mcp-server@next"],
  "transport": "stdio"
}
```

## 동작 확인

1. AI 도구에 "nitro-device-info MCP 서버는 어떤 도구를 제공하나요?"라고 물어보세요.
2. 답에 `search_docs`, `get_api`, `list_apis`가 나오면 연결된 것입니다.

## 서버의 도구

| 도구 | 하는 일 | 질문 예시 |
| --- | --- | --- |
| `search_docs` | 자연어로 문서 검색 | "기기 모델을 어떻게 읽나요?" |
| `get_api` | API 하나의 자세한 정보 보기 | "getBatteryLevel을 보여 주세요" |
| `list_apis` | 범주, 플랫폼, 타입별 API 목록 보기 | "네트워크 API를 모두 보여 주세요" |

## 사용 예제

### 기본 API 질문

> "기기의 배터리 잔량을 어떻게 읽나요?"

AI가 MCP 서버에서 API를 찾아 이런 코드로 답할 수 있습니다.

```typescript
import { DeviceInfoModule } from '@nitro-device-info/react-native';

// Get battery level (0.0 to 1.0)
const batteryLevel = DeviceInfoModule.getBatteryLevel();
console.log(batteryLevel === undefined
  ? 'Battery: unavailable'
  : `Battery: ${Math.round(batteryLevel * 100)}%`);
```

### API 찾기

> "네트워크 정보를 읽는 API에는 무엇이 있나요?"

### 플랫폼별 질문

> "iOS에서 getIpAddress가 undefined를 반환하는 이유는 무엇인가요?"

### 코드 생성

> "모든 기기 정보를 화면에 표시하는 코드를 만들어 주세요"

### device attestation

서버는 device attestation API를 색인하지 않습니다. 이 API는 별도 패키지인 [`@nitro-device-integrity/react-native`](https://github.com/l2hyunwoo/react-native-nitro-device-integrity/tree/v2)에 있습니다.

## 서버가 보는 문서

서버는 패키지에 함께 들어 있는 문서를 검색하므로 웹사이트나 소스 저장소가 없어도 됩니다. 답이 코드와 다르면 설치한 라이브러리 버전의 TypeScript 타입을 따르세요.

- `get_api`는 패키지 루트의 시그니처를 돌려줍니다. `/compat`은 옮기기 안내를 확인하세요.
- 한국어로 검색하면 한국어 문서를 찾습니다. 질문을 번역하지는 않으며, 조사나 띄어쓰기가 다르면 찾지 못할 수 있습니다.

## 문제 해결

### 서버가 로드되지 않는 경우

1. Node.js가 v20.0.0 이상인지 확인하세요.
   ```bash
   node --version
   ```

2. npx가 동작하는지 확인하세요.
   ```bash
   npx --version
   ```

3. 서버를 직접 실행해 보세요.
   ```bash
   npx @nitro-device-info/mcp-server@next --help
   ```

4. Claude Desktop 로그를 확인하세요(macOS).
   ```bash
   tail -f ~/Library/Logs/Claude/mcp*.log
   ```

### 자주 생기는 문제

| 문제 | 원인 | 해결 방법 |
| --- | --- | --- |
| "command not found" | PATH에 Node.js가 없음 | Node.js를 다시 설치하거나 PATH에 추가하세요. |
| "npm ERR! 404" | npm이 패키지를 찾지 못함 | 패키지 이름과 npm 레지스트리 설정을 확인하세요. |
| JSON 구문 오류 | 설정 파일의 문법이 잘못됨 | 마지막 쉼표와 빠진 따옴표가 있는지 확인하세요. |
| 서버 시간 초과 | 네트워크나 레지스트리가 느림 | 내려받지 않아도 되도록 서버를 전역으로 설치하세요. |

## 개발

빌드할 때 API 명세, 웹사이트 문서, 라이브러리 README를 `data/`에 복사합니다. 원문을 바꿨다면 패키지를 다시 빌드하세요. 바뀐 내용은 이 패키지의 다음 릴리스부터 사용자에게 전달됩니다.

### 소스에서 실행

```bash
git clone --branch v2 https://github.com/l2hyunwoo/react-native-nitro-device-info.git
cd react-native-nitro-device-info
yarn install
yarn workspace @nitro-device-info/mcp-server build
yarn workspace @nitro-device-info/mcp-server start
```

### 테스트 실행

```bash
yarn workspace @nitro-device-info/mcp-server test
```

## 라이선스

MIT
