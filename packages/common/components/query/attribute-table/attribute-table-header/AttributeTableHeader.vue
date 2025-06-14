<template>
  <div :class="ns.e('header')">
    <mapgis-ui-toolbar :bordered="false" size="small">
      <span>{{ props.selectedRowNum }} 已选择</span>
      <a-switch
        checked-children="范围过滤"
        un-checked-children="范围过滤"
        v-model:checked="filterWithMap"
        size="small"
        style="margin: 0 8px"
      />
      <a-switch
        checked-children="高亮已选择"
        un-checked-children="高亮已选择"
        v-model:checked="hightlightSelection"
        size="small"
        style="margin: 0 8px"
      />
      <mapgis-ui-toolbar-command title="缩放至已选择" icon="mapgis-map"> </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-command title="清除选择" icon="mapgis-close-circle" @click="handleClearSelectClick">
      </mapgis-ui-toolbar-command>
      <mapgis-ui-toolbar-space />
      <mapgis-ui-toolbar-command-group>
        <slot name="toolbar"></slot>
        <a-divider v-if="$slots.toolbar" type="vertical" />
        <mapgis-ui-toolbar-command title="刷新" icon="mapgis-redo" @click="handleRefreshClick" />
        <attribute-table-column-setting :columns="columns" @reset-columns="handleResetColumns" />
        <mapgis-ui-toolbar-command
          :title="isFullscreen ? '取消全屏' : '全屏'"
          :icon="isFullscreen ? 'mapgis-collapse' : 'mapgis-expand'"
          @click="handleFullscreenChange"
        ></mapgis-ui-toolbar-command>
      </mapgis-ui-toolbar-command-group>
    </mapgis-ui-toolbar>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableHeaderProps, attributeTableHeaderEmits } from '../types'
import { useAttributeTableHeader } from './use-attribute-table-header'
import AttributeTableColumnSetting from './AttributeTableColumnSetting.vue'

defineOptions({
  name: 'AttributeTableHeader'
})

const props = defineProps(attributeTableHeaderProps)
const emit = defineEmits(attributeTableHeaderEmits)

const ns = useNamespace('attribute-table')

const {
  filterWithMap,
  hightlightSelection,
  columns,
  isFullscreen,
  handleClearSelectClick,
  handleRefreshClick,
  handleResetColumns,
  handleFullscreenChange
} = useAttributeTableHeader(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
