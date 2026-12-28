import { defineConfigWithTheme, type DefaultTheme, type HeadConfig } from 'vitepress';
import { generateLlmDocs } from '../scripts/llms.mjs';
import {
  anchor,
  content,
  description,
  editPattern,
  groups,
  manifest,
  name,
  nav,
  output,
  prerelease,
  repository,
  siteUrl,
  versions,
} from './site.mts';

const base = new URL(siteUrl).pathname;

function theme(korean: boolean): DefaultTheme.Config {
  const prefix = korean ? '/ko/' : '/';
  return {
    nav: [
      {
        text: korean ? '문서' : 'Docs',
        link: prefix + nav.docs,
        activeMatch: `^${prefix}(start|concepts|guides?|examples)/`,
      },
      {
        text: korean ? 'API 레퍼런스' : 'API reference',
        link: prefix + nav.reference,
        activeMatch: `^${prefix}${nav.reference.split('/')[0]}/`,
      },
      ...(versions.length > 1
        ? [
            {
              text: versions.find(({ url }) => url === siteUrl)!.name,
              items: versions.map((version) => ({
                text: version.name,
                link: korean ? `${version.url}ko/` : version.url,
                target: '_self',
              })),
            },
          ]
        : []),
    ],
    sidebar: groups.map(([en, ko, pages]) => ({
      text: korean ? ko : en,
      items: pages.map(([english, translated, path]) => ({
        text: korean ? translated : english,
        link: prefix + path,
      })),
    })),
    outline: {
      label: korean ? '이 페이지에서' : 'On this page',
      level: [2, 3],
    },
    editLink: {
      pattern: editPattern,
      text: korean ? 'GitHub에서 이 페이지 수정' : 'Edit this page on GitHub',
    },
    footer: { message: korean ? 'MIT 라이선스' : 'MIT License' },
    docFooter: {
      prev: korean ? '이전' : 'Previous',
      next: korean ? '다음' : 'Next',
    },
    lastUpdated: { text: korean ? '마지막 수정' : 'Last updated' },
    sidebarMenuLabel: korean ? '메뉴' : 'Menu',
    returnToTopLabel: korean ? '맨 위로' : 'Return to top',
    darkModeSwitchLabel: korean ? '테마' : 'Appearance',
    darkModeSwitchTitle: korean ? '다크 모드로 전환' : 'Switch to dark theme',
    lightModeSwitchTitle: korean
      ? '라이트 모드로 전환'
      : 'Switch to light theme',
    langMenuLabel: korean ? '언어 변경' : 'Change language',
  };
}

type ThemeConfig = DefaultTheme.Config & { stable?: string }

export default defineConfigWithTheme<ThemeConfig>({
  title: name,
  description: description.en,
  srcDir: content,
  outDir: output,
  base,
  lastUpdated: true,
  sitemap: { hostname: siteUrl },
  head: [
    ['link', { rel: 'icon', type: 'image/png', href: `${base}mascot.png` }],
    ['meta', { property: 'og:image', content: `${siteUrl}mascot.png` }],
    // Search results must lead to the stable docs.
    ...(prerelease
      ? [['meta', { name: 'robots', content: 'noindex' }] as HeadConfig]
      : []),
  ],
  markdown: {
    theme: {
      light: 'github-light-high-contrast',
      dark: 'github-dark-high-contrast',
    },
    anchor,
  },
  transformHead({ pageData }) {
    const file = pageData.relativePath;
    if (file === '404.md') return [];
    const prefix = file.startsWith('ko/') ? 'ko/' : '';
    const head: HeadConfig[] = [
      ['link', { rel: 'describedby', href: `${siteUrl}${prefix}llms.txt` }],
    ];
    if (file !== `${prefix}index.md`) {
      head.push([
        'link',
        { rel: 'alternate', type: 'text/markdown', href: siteUrl + file },
      ]);
    }
    return head;
  },
  buildEnd: (config) =>
    generateLlmDocs(config, {
      name,
      description,
      groups,
      manifest,
      siteUrl,
    }),
  locales: {
    root: { label: 'English', lang: 'en', themeConfig: theme(false) },
    ko: {
      label: '한국어',
      lang: 'ko',
      description: description.ko,
      themeConfig: theme(true),
    },
  },
  themeConfig: {
    // The notice on prerelease pages links to the stable docs.
    stable: prerelease ? versions[0].url : undefined,
    logo: { src: '/mascot.png', alt: '', width: 36, height: 36 },
    socialLinks: [{ icon: 'github', link: repository }],
    search: {
      provider: 'local',
      options: {
        locales: {
          ko: {
            translations: {
              button: { buttonText: '검색', buttonAriaLabel: '문서 검색' },
              modal: {
                displayDetails: '자세히 보기',
                resetButtonTitle: '검색어 지우기',
                backButtonTitle: '검색으로 돌아가기',
                noResultsText: '검색 결과가 없습니다',
                footer: {
                  selectText: '선택',
                  navigateText: '이동',
                  closeText: '닫기',
                },
              },
            },
          },
        },
      },
    },
  },
});
