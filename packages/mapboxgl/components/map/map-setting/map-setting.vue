<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-ui-switch-panel v-model:checked="compass" size="small" label="罗盘" />
      <mapgis-ui-switch-panel v-model:checked="zoom" size="small" label="缩放" />
      <mapgis-ui-switch-panel v-model:checked="statusbar" size="small" label="状态栏" />
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { mapSettingProps, mapSettingEmits } from './types'
import { useMapSetting } from './use-map-setting'

defineOptions({
  name: 'MapgisMapSetting'
})

const props = defineProps(mapSettingProps)
const emit = defineEmits(mapSettingEmits)

const ns = useNamespace('map-setting')

const { compass, zoom, statusbar, setSettingConfig, getSettingConfig } = useMapSetting(props, emit)

defineExpose({
  setSettingConfig,
  getSettingConfig
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
