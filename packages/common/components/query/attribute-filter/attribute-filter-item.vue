<template>
  <div :class="[ns.b()]">
    <a-row type="flex" align="middle">
      <a-col flex="1 1 0%">
        <a-row type="flex" :gutter="[8, 4]" align="middle">
          <a-col :span="12">
            <a-select placeholder="未知" v-model:value="filterItem.firstField" size="small" style="width: 100%">
              <a-select-option
                v-for="(item, index) in fieldData"
                :key="index"
                :value="item.alias || item.name"
                :title="item.alias || item.name"
              >
                {{ item.alias || item.name }}
              </a-select-option>
            </a-select>
          </a-col>
          <a-col :span="12">
            <a-select v-model:value="filterItem.operValue" size="small" @change="handleOperChange" style="width: 100%">
              <a-select-option
                v-for="(item, index) in operOptions"
                :key="index"
                :value="item.value"
                :disabled="
                  !showValueInput &&
                  ['between', 'not', 'start', 'end', 'include', 'notInclude', 'undefined', '!undefined'].includes(
                    item.value
                  )
                "
              >
                {{ item.label }}
              </a-select-option>
            </a-select>
          </a-col>
          <a-col :span="12">
            <template v-if="!betweenInput && showValueInput">
              <a-input v-model:value="filterItem.secondField" size="small" :disabled="notInput" style="width: 100%" />
            </template>
            <template v-else-if="betweenInput">
              <a-row type="flex" align="middle">
                <a-col flex="1 1 0%">
                  <a-input v-model:value="filterItem.secondFieldBetweent[0]" size="small" />
                </a-col>
                <span style="margin: 0 5px">和</span>
                <a-col flex="1 1 0%">
                  <a-input v-model:value="filterItem.secondFieldBetweent[1]" size="small" />
                </a-col>
              </a-row>
            </template>
            <template v-if="showValueSelect">
              <a-select style="width: 100%" v-model:value="filterItem.secondField" size="small">
                <a-select-option
                  v-for="(item, index) in valueSelectData"
                  :key="index"
                  :value="item.alias || item.name"
                  :title="item.alias || item.name"
                >
                  {{ item.alias || item.name }}
                </a-select-option>
              </a-select>
            </template>
          </a-col>
          <a-col :span="12">
            <a-select v-model:value="filterItem.valueType" size="small" style="width: 100%">
              <a-select-option
                v-for="(item, index) in valueTypeOptions"
                :key="index"
                :value="item.value"
                :disabled="
                  (betweenInput ||
                    notInput ||
                    ['between', 'not', 'start', 'end', 'include', 'notInclude'].includes(filterItem.operValue)) &&
                  item.value !== 'value'
                "
              >
                {{ item.label }}
              </a-select-option>
            </a-select>
          </a-col>
        </a-row>
      </a-col>
      <mapgis-ui-icon-identity
        title="删除"
        :class="[ns.e('operation'), ns.em('operation', 'close')]"
        icon="mapgis-close"
        :width="24"
        :height="24"
        @click="handleFilterItemRemove"
      />
    </a-row>
  </div>
</template>
<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeFilterItemProps, attributeFilterItemEmits } from './types'
import { useAttributeFilterItem } from './use-attribute-filter-item'

const props = defineProps(attributeFilterItemProps)
const emit = defineEmits(attributeFilterItemEmits)

const ns = useNamespace('attribute-filter-item')

defineOptions({
  name: 'MapgisAttributeFilterItem'
})

const {
  filterItem,
  fieldData,
  valueTypeOptions,
  operOptions,
  notInput,
  betweenInput,
  showValueInput,
  showValueSelect,
  valueSelectData,
  handleOperChange,
  handleFilterItemRemove
} = useAttributeFilterItem(props, emit)
</script>
<style lang="less" scoped>
@import './style/index.less';
</style>
