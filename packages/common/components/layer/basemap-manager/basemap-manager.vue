<template>
  <div :class="[ns.b()]">
    <mapgis-ui-switch-panel v-model:checked="show" size="small" label="显示底图" />
    <a-empty v-if="showEmptyImage" :image="emptyImage()" description="" :class="[ns.em('empty', 'image')]" />
    <div v-else :class="ns.e('basemap-wrapper')">
      <div
        :class="[
          ns.e('basemap-item'),
          item.select && ns.em('basemap-item', 'select'),
          item.disabled && ns.em('basemap-item', 'disabled'),
          item.visible ? '' : ns.em('basemap-item', 'invisible')
        ]"
        v-for="item in basemapList"
        :key="item.id"
        @click="handleBasemapItemClick(item)"
      >
        <div :class="ns.em('basemap-item', 'image')">
          <img :src="item.image || emptyImage()" />
        </div>
        <div :class="ns.em('basemap-item', 'name')">
          {{ item.name }}
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { basemapManagerProps, basemapManagerEmits } from './types'
import { useBasemapManager } from './use-basemap-manager'

defineOptions({
  name: 'MapgisBasemapManager'
})

const props = defineProps(basemapManagerProps)
const emit = defineEmits(basemapManagerEmits)

const ns = useNamespace('basemap-manager')

const { basemapList, show, showEmptyImage, emptyImage, handleBasemapItemClick, getBasemapList } = useBasemapManager(
  props,
  emit
)

defineExpose({
  getBasemapList
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
