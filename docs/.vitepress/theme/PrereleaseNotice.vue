<script setup>
import { useData } from 'vitepress'

const { lang, theme } = useData()
</script>

<template>
  <p v-if="theme.stable" class="prerelease-notice">
    <template v-if="lang === 'ko'">
      사전 배포 버전 문서입니다.
      <a :href="`${theme.stable}ko/`" target="_self">안정 버전 문서 보기</a>
    </template>
    <template v-else>
      These docs cover a prerelease.
      <a :href="theme.stable" target="_self">Read the stable docs</a>
    </template>
  </p>
</template>
