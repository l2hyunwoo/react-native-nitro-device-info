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
  async enhanceApp({ app }) {
    app.component('LibraryHome', LibraryHome);
    // Links to a heading on the former single API page open the page that has it now.
    if (!import.meta.env.SSR && location.hash) {
      const match = location.pathname.match(/^(.*\/api\/)device-info(\.html)?$/);
      if (match) {
        const { data } = await import('./moved.data.mts');
        const hash = location.hash;
        const id = Object.keys(data).find(
          (key) => hash === `#${key}` || hash === `#${encodeURIComponent(key)}`
        );
        if (id) location.replace(`${match[1]}${data[id]}.html#${id}`);
      }
    }
  },
} satisfies Theme;
