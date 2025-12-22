<template>
  <h4>HEX8</h4>
  <mapgis-ui-color-picker v-model:color="colorHex" :disableAlpha="false" colorFormat="hex"></mapgis-ui-color-picker>
  <br />
  <h4>HEX</h4>
  <mapgis-ui-color-picker v-model:color="colorHex2" :disableAlpha="true" colorFormat="hex"></mapgis-ui-color-picker>
  <br />
  <h4>RGBA</h4>
  <mapgis-ui-color-picker v-model:color="colorHex" :disableAlpha="false"></mapgis-ui-color-picker>
  <br />
  <mapgis-ui-color-picker v-model:color="colorRgba" :disableAlpha="false"></mapgis-ui-color-picker>
  <br />
  <h4>RGB</h4>
  <mapgis-ui-color-picker v-model:color="colorHex2" :disableAlpha="true" :showColorText="false">
  </mapgis-ui-color-picker>
  <br />
  <mapgis-ui-color-picker v-model:color="colorRgb" :showBorder="false" :disableAlpha="true"></mapgis-ui-color-picker>
  <br />
  <h4>前置标签</h4>
  <mapgis-ui-color-picker
    :disableAlpha="false"
    :showColorText="false"
    :color="visibleColor"
    @change="val => (visibleColor = `rgba(${val.rgba.r}, ${val.rgba.g}, ${val.rgba.b}, ${val.rgba.a})`)"
  >
    <template #addonBefore>
      <a-tooltip title="可视">
        <mapgis-ui-iconfont type="mapgis-kejian" />
      </a-tooltip>
    </template>
  </mapgis-ui-color-picker>
  <br />
  <h4>大小</h4>
  <mapgis-ui-color-picker v-model:color="colorRgb" size="small" :disableAlpha="true"> </mapgis-ui-color-picker>
  <br />
  <mapgis-ui-color-picker v-model:color="colorRgb" size="default" :disableAlpha="true"> </mapgis-ui-color-picker>
  <br />
  <mapgis-ui-color-picker v-model:color="colorRgb" size="large" :disableAlpha="true"> </mapgis-ui-color-picker>
  <br />
  <h4>RGBA确认框</h4>
  <mapgis-ui-color-picker v-model:color="colorHex" :disableAlpha="false" :disableConfirm="false">
  </mapgis-ui-color-picker>
  <br />
  <mapgis-ui-color-picker v-model:color="colorRgba" :disableAlpha="false" :disableConfirm="false">
  </mapgis-ui-color-picker>
  <br />
  <h4>RGB确认框</h4>
  <mapgis-ui-color-picker v-model:color="colorHex2" :disableAlpha="true" :showColorText="false" :disableConfirm="false">
  </mapgis-ui-color-picker>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const colorHex = ref('#ff000080')
const colorRgba = ref('rgba(255, 0, 0, 0.5)')
const colorHex2 = ref('#ff0000')
const colorRgb = ref('rgba(255, 0, 0)')
const visibleColor = ref('#00ff00')
</script>
