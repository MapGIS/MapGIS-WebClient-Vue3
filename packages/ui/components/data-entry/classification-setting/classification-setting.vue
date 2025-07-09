<template>
  <div :class="[ns.b()]">
    <a-table
      bordered
      size="small"
      :pagination="false"
      :columns="tableColumns"
      :data-source="tableData"
      :scroll="{ y: 350 }"
    >
      <template #bodyCell="{ record, index, column }">
        <template v-if="column.dataIndex === 'config'">
          <slot name="config" :record="record">
            <a-input v-model:value="record.config" size="small"></a-input>
          </slot>
        </template>
        <template v-if="showValue && column.dataIndex === 'value'">
          <a-row v-if="!uniqueValue">
            <a-col span="11">
              <a-input-number size="small" :value="record.min" readonly></a-input-number>
            </a-col>
            <a-col span="2">
              <span> - </span>
            </a-col>
            <a-col span="11">
              <a-input-number
                :class="[!valueReadonly && ns.e('editable')]"
                v-model:value="record.max"
                size="small"
                :readonly="valueReadonly"
                :min="record.min"
                :max="getMax(index)"
                @change="changeMax(record, index)"
              />
            </a-col>
          </a-row>
          <template v-else>
            <div v-if="valueReadonly" :title="record.unique">{{ record.unique }}</div>
            <template v-else>
              <a-input-number
                v-if="typeof record.unique === 'number'"
                :class="[ns.e('editable')]"
                v-model:value="record.unique"
                size="small"
              />
              <a-input v-else v-model:value="record.unique" :class="[ns.e('editable')]" size="small" />
            </template>
          </template>
        </template>
        <template v-if="column.dataIndex === 'operation'">
          <a-tooltip placement="top" title="删除">
            <mapgis-ui-iconfont
              :class="[ns.e('operation'), ns.em('operation', 'delete')]"
              type="mapgis-delete"
              @click="remove(index)"
            >
            </mapgis-ui-iconfont>
          </a-tooltip>
          <a-tooltip placement="top" title="向下插入一行">
            <mapgis-ui-iconfont :class="ns.e('operation')" type="mapgis-plus" @click="add(index)"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { classificationSettingProps, classificationSettingEmits } from './types'
import { useClassificationSetting } from './use-classification-setting'

defineOptions({
  name: 'MapgisUiClassificationSetting'
})

const props = defineProps(classificationSettingProps)
const emit = defineEmits(classificationSettingEmits)

const ns = useNamespace('ui-classification-setting')

const { tableColumns, tableData, changeMax, getMax, remove, add } = useClassificationSetting(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
