<template>
  <div class="placement-preview">
    <div style="width: 100%; height: 400px; position: relative; border: 1px solid var(--mapgis-color-border)">
      <mapgis-ui-placement v-for="position in positions" :key="position" :position="position" :offset="[16, 16]">
        <a-card>{{ position }}</a-card>
      </mapgis-ui-placement>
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
