<template>
  <div :class="ns.e('search_panel')">
    <a-input :class="ns.e('search_input')" v-model:value="value" :placeholder="placeholder">
      <template #prefix>
        <mapgis-ui-iconfont type="mapgis-search" />
      </template>
    </a-input>
  </div>
</template>

<script setup lang="ts">
import { MapgisUIIconfont } from '@mapgis/client-vue-ui-components'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerManagerSearchProps, layerManagerSearchEmits } from '../types'
import { useLayerManagerSearch } from './use-layer-manager-search'

defineOptions({
  name: 'MapgisLayerManagerSearch'
})

const props = defineProps(layerManagerSearchProps)
const emit = defineEmits(layerManagerSearchEmits)

const ns = useNamespace('layer-manager')

const { placeholder, value } = useLayerManagerSearch(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
