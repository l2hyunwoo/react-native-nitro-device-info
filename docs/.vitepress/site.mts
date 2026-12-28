import { slug } from 'github-slugger';

// Site-specific values. Everything else in .vitepress is shared by the Nitro library sites.
export const name = 'Nitro Device Info';
export const repository =
  'https://github.com/l2hyunwoo/react-native-nitro-device-info';
export const siteUrl =
  'https://l2hyunwoo.github.io/react-native-nitro-device-info/';
/** Folders, relative to this project. */
export const content = 'docs';
export const output = 'doc_build';
/** The package whose version the AI exports name. */
export const manifest = '../packages/react-native-nitro-device-info/package.json';
/** Keeps the heading anchors that existing links to this site use. */
export const anchor = { slugify: (text: string) => slug(text) };
/** True on the branch that builds the docs for the next major version. */
export const prerelease = false;
/** The deploy workflow sets NEXT_DOCS when it also publishes the prerelease docs. */
export const versions = [
  { name: '1.x', url: siteUrl },
  ...(process.env.NEXT_DOCS === 'true'
    ? [{ name: '2.x (next)', url: `${siteUrl}next/` }]
    : []),
];
export const editPattern = `${repository}/edit/main/docs/docs/:path`;
export const description = {
  en: 'Read device, battery, network, and app information in React Native with Nitro Modules.',
  ko: 'Nitro Modules로 React Native에서 기기, 배터리, 네트워크, 앱 정보를 읽습니다.',
};
export const nav = {
  docs: 'guide/getting-started',
  reference: 'api/',
};

type Page = readonly [english: string, korean: string, path: string];
type Group = readonly [english: string, korean: string, pages: readonly Page[]];

export const groups: readonly Group[] = [
  [
    'Get started',
    '시작하기',
    [
      ['Introduction', '소개', 'guide/introduction'],
      ['Installation', '설치', 'guide/getting-started'],
      ['Expo setup', 'Expo 설정', 'guide/expo-setup'],
      ['Read your first values', '첫 기기 정보 읽기', 'guide/quick-start'],
    ],
  ],
  [
    'Guides',
    '가이드',
    [
      ['Follow changing values', '바뀌는 값 구독하기', 'guide/react-hooks'],
      ['Basic examples', '기본 예제', 'examples/basic-usage'],
      ['Advanced examples', '고급 예제', 'examples/advanced-usage'],
      ['Web and server rendering', '웹과 서버 렌더링', 'guide/web-support'],
      ['How calls reach native code', '네이티브 호출 방식', 'guide/why-nitro-module'],
      ['Use the docs with AI tools', 'AI 도구에서 문서 사용하기', 'guide/mcp-integration'],
    ],
  ],
  [
    'Migrate',
    '마이그레이션',
    [
      ['From another library', '다른 라이브러리에서 옮기기', 'api/migration'],
      ['Prepare for 2.x', '2.x 준비하기', 'guide/prepare-for-v2'],
    ],
  ],
  [
    'Reference',
    'API 레퍼런스',
    [
      ['Overview', '개요', 'api/'],
      ['DeviceInfoModule', 'DeviceInfoModule', 'api/device-info'],
      ['Device and display', '기기와 화면', 'api/device'],
      ['System, battery, and CPU', '시스템, 배터리, CPU', 'api/system'],
      ['Network, carrier, audio, and location', '네트워크, 통신사, 오디오, 위치', 'api/connectivity'],
      ['App and installation', '앱과 설치', 'api/application'],
      ['Event listeners', '이벤트 리스너', 'api/events'],
      ['Android, iOS, and legacy', 'Android, iOS, 레거시', 'api/platform-specific'],
      ['Hooks', 'React 훅', 'api/hooks'],
      ['Types', '타입', 'api/types'],
      ['Platform support', '플랫폼 지원', 'api/platform-support'],
      ['Local integrity checks', '로컬 무결성 검사', 'api/device-integrity'],
      ['Device attestation', 'Device attestation', 'api/device-attestation'],
    ],
  ],
  [
    'Contribute',
    '기여하기',
    [['Edit these docs', '문서 고치기', 'contributing/documentation']],
  ],
];
