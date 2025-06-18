<template>
  <a-popover placement="bottomLeft" trigger="click">
    <template #title>
      <div :class="ns.e('column-title')">
        <a-checkbox
          :indeterminate="indeterminate"
          v-model:checked="isColumnAllSelected"
          @change="handleColumnAllSelectChange"
        >
          列展示
        </a-checkbox>
        <a-button size="small" type="link" @click="handleResetColumns"> 重置 </a-button>
      </div>
    </template>
    <template #content>
      <draggable
        :list="columns"
        :force-fallback="true"
        :item-key="key => key"
        ghost-class="ghost"
        handle=".move"
        animation="300"
        @start="handleColumnDragStart"
        @end="handleColumnDragStartEnd"
      >
        <template #item="{ element }">
          <div :class="ns.e('column-item')" :key="element.key">
            <a-space>
              <mapgis-ui-iconfont
                class="move"
                :class="[ns.e('operation'), ns.em('operation', 'move')]"
                type="mapgis-move"
              />
              <a-checkbox v-model:checked="element.visible" @change="handleColumnShowChange(element)">
                {{ element.title }}
              </a-checkbox>
            </a-space>
            <a-space :class="ns.e('column-operation')">
              <mapgis-ui-icon-identity
                title="固定到左侧"
                :class="[
                  ns.e('operation'),
                  ns.em('operation', 'left'),
                  !element.visible && ns.em('operation', 'disabled'),
                  element.fixed === 'left' && ns.em('operation', 'active')
                ]"
                icon="mapgis-zuo"
                :width="16"
                :height="16"
                @click="handleColumnOrderChange(element, 'left')"
              >
              </mapgis-ui-icon-identity>
              <mapgis-ui-icon-identity
                title="固定到右侧"
                :class="[
                  ns.e('operation'),
                  ns.em('operation', 'right'),
                  !element.visible && ns.em('operation', 'disabled'),
                  element.fixed === 'right' && ns.em('operation', 'active')
                ]"
                icon="mapgis-you"
                :width="16"
                :height="16"
                @click="handleColumnOrderChange(element, 'right')"
              >
              </mapgis-ui-icon-identity>
            </a-space>
          </div>
        </template>
      </draggable>
    </template>
    <mapgis-ui-toolbar-command title="列配置" icon="mapgis-setting" />
  </a-popover>
</template>

<script setup>
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeTableColumnSettingProps, attributeTableColumnSettingEmits } from '../types'
import { useAttributeTableColumnSetting } from './use-attribute-table-column-setting'
import Draggable from 'vuedraggable'

defineOptions({
  name: 'AttributeTableColumnSetting'
})

const props = defineProps(attributeTableColumnSettingProps)
const emit = defineEmits(attributeTableColumnSettingEmits)

const ns = useNamespace('attribute-table')

const {
  indeterminate,
  isColumnAllSelected,
  columns,
  handleColumnAllSelectChange,
  handleResetColumns,
  handleColumnDragStart,
  handleColumnDragStartEnd,
  handleColumnShowChange,
  handleColumnOrderChange
} = useAttributeTableColumnSetting(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
