<template>
  <div :class="[ns.b()]">
    <a-tooltip :title="enablePick ? '关闭拾取' : '开启拾取'">
      <div :class="[ns.e('button'), enablePick ? ns.em('button', 'pick') : '']" @click="handlePickChangeClick">
        <mapgis-ui-iconfont type="mapgis-search" />
      </div>
    </a-tooltip>
    <teleport
      :to="attributeTableContainerElement"
      v-if="queryResult.inAttributeTable && attributeTableContainerElement"
    >
      <!-- 阻止属性表气泡框打开 -->
      <mapgis-attribute-table-composer
        :layersParams="layersParams"
        :queryShowStyle="pickShowStyle"
        :customMaxHeight="getAttributeTableMaxHeight"
        closable
        @beforePopupOpen="payload => (payload.popupOptions.prevent = true)"
        @close="destroyAttributeTable"
      >
      </mapgis-attribute-table-composer>
    </teleport>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { pickProps, pickEmits } from './types'
import { usePick } from './use-pick'

defineOptions({
  name: 'MapgisPick'
})

const props = defineProps(pickProps)
const emit = defineEmits(pickEmits)

const ns = useNamespace('pick')

const {
  enablePick,
  layersParams,
  pickShowStyle,
  queryResult,
  attributeTableContainerElement,
  handlePickChangeClick,
  getAttributeTableMaxHeight,
  destroyAttributeTable,
  clearState
} = usePick(props, emit)

defineExpose({
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/loading.less';
</style>
