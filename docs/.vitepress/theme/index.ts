import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';
import LibraryHome from './LibraryHome.vue';
import './family.css';
import './site.css';

export default {
  extends: DefaultTheme,
  enhanceApp({ app }) {
    app.component('LibraryHome', LibraryHome);
  },
} satisfies Theme;
