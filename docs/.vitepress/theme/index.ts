import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import { h } from 'vue'
import LibraryHome from './LibraryHome.vue';
import PrereleaseNotice from './PrereleaseNotice.vue'
import './family.css';
import './site.css';

export default {
  extends: DefaultTheme,
  Layout: () =>
    h(DefaultTheme.Layout, null, {
      'doc-before': () => h(PrereleaseNotice),
      'home-hero-before': () => h(PrereleaseNotice),
    }),
  enhanceApp({ app }) {
    app.component('LibraryHome', LibraryHome);
  },
} satisfies Theme;
