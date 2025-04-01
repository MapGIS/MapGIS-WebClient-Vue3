<script setup lang="ts">
import Layout from './views/layout/index.vue'
import { useAppStore } from './stores/app'

const appStore = useAppStore()
</script>

<template>
  <a-config-provider :theme="appStore.theme">
    <mapgis-theme-provider>
      <Layout></Layout>
    </mapgis-theme-provider>
  </a-config-provider>
</template>
