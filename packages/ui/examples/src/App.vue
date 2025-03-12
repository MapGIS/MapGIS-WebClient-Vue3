<script setup lang="ts">
import Layout from './views/layout/index.vue'
import { useAppStore } from './stores/app'

const appStore = useAppStore()
</script>

<template>
  <a-config-provider :theme="appStore.theme">
    <theme-provider>
      <Layout></Layout>
    </theme-provider>
  </a-config-provider>
</template>
