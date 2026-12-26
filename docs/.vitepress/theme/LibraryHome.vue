<script setup>
import { useData, withBase } from 'vitepress';
import { computed } from 'vue';

const { frontmatter, lang, site } = useData();
const korean = computed(() => lang.value === 'ko');
const home = computed(() => frontmatter.value.home);
const page = (link) =>
  withBase(link.replace(/^([^#]*[^/#])(#|$)/, '$1.html$2'));

const libraries = [
  {
    name: 'Nitro Device Info',
    url: 'https://l2hyunwoo.github.io/react-native-nitro-device-info/',
    en: 'Device, battery, network, and app information',
    ko: '기기, 배터리, 네트워크, 앱 정보',
  },
  {
    name: 'Nitro Device Integrity',
    url: 'https://l2hyunwoo.github.io/react-native-nitro-device-integrity/',
    en: 'Play Integrity, App Attest, and DeviceCheck tokens',
    ko: 'Play Integrity, App Attest, DeviceCheck 토큰',
  },
  {
    name: 'Nitro Cookies',
    url: 'https://l2hyunwoo.github.io/react-native-nitro-cookies/',
    en: 'Native HTTP cookie storage',
    ko: '네이티브 HTTP 쿠키 저장소',
  },
  {
    name: 'Nitro WebView',
    url: 'https://l2hyunwoo.github.io/nitro-webview/',
    en: 'Web content inside your app',
    ko: '앱 안에서 웹 콘텐츠 표시',
  },
];
const siblings = computed(() =>
  libraries
    .filter(({ name }) => name !== site.value.title)
    .map((library) => ({
      ...library,
      description: korean.value ? library.ko : library.en,
      href: korean.value && library.url.includes('github.io')
        ? `${library.url}ko/`
        : library.url,
    }))
);
</script>

<template>
  <div class="home">
    <header class="home-hero">
      <div class="home-inner home-hero-grid">
        <div>
          <h1>{{ home.title }}</h1>
          <p class="home-lead">{{ home.lead }}</p>
          <pre class="home-install" tabindex="0"><code>{{ home.install }}</code></pre>
          <div class="home-actions">
            <a
              v-for="(action, index) in home.actions"
              :key="action.link"
              :class="index === 0 ? 'home-primary' : 'home-secondary'"
              :href="page(action.link)"
              >{{ action.text }}</a
            >
          </div>
        </div>
        <img
          class="home-mascot"
          :src="withBase('/mascot.png')"
          alt=""
          :width="home.mascot.width"
          :height="home.mascot.height"
          fetchpriority="high"
        />
      </div>
    </header>

    <section class="home-inner home-sample vp-doc"><slot /></section>

    <section class="home-inner home-section">
      <h2>{{ home.tasksTitle }}</h2>
      <ul class="home-tasks">
        <li v-for="task in home.tasks" :key="task.link">
          <a :href="page(task.link)">{{ task.text }}</a>
          <p>{{ task.details }}</p>
        </li>
      </ul>
    </section>

    <section class="home-inner home-section">
      <h2>
        {{ korean ? '함께 쓰는 Nitro 라이브러리' : 'More Nitro libraries' }}
      </h2>
      <ul class="home-family">
        <li v-for="library in siblings" :key="library.name">
          <a :href="library.href">{{ library.name }}</a>
          <p>{{ library.description }}</p>
        </li>
      </ul>
    </section>
  </div>
</template>
