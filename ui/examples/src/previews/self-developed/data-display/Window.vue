<template>
  <div class="window-preview">
    <div style="width: 100%; height: 400px; position: relative; border: 1px solid var(--mapgis-color-border)">
      <mapgis-ui-window
        v-for="position in positions"
        :key="position"
        visible
        :min-width="240"
        :max-height="120"
        :anchor="position"
        title="示例窗口"
      >
        <div>{{ position }}</div>
      </mapgis-ui-window>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const positions = ref([
  'top-right',
  'top-left',
  'bottom-right',
  'bottom-left',
  'top-center',
  'bottom-center',
  'center-right',
  'center-left',
  'center-center'
])
</script>

<style lang="less" scoped></style>
