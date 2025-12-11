<template>
  <a-switch v-model:checked="showValue" checked-children="显示值" un-checked-children="不显示值" />
  <a-divider orientation="left">范围分段值</a-divider>
  <mapgis-ui-classification-setting
    v-model:items="rangeItems"
    configLabel="颜色"
    valueLabel="坡向范围"
    :showValue="showValue"
    @change="handleChange1"
  >
  </mapgis-ui-classification-setting>
  <a-divider orientation="left">唯一值（字符串型）</a-divider>
  <mapgis-ui-classification-setting
    v-model:items="uniqueStringItems"
    configLabel="颜色"
    valueLabel="坡向"
    uniqueValue
    :showValue="showValue"
    @change="handleChange2"
  >
  </mapgis-ui-classification-setting>
  <a-divider orientation="left">唯一值（数值型）</a-divider>
  <mapgis-ui-classification-setting
    v-model:items="uniqueNumberItems"
    configLabel="颜色"
    valueLabel="坡向"
    uniqueValue
    uniqueItemCountEditable
    :minUniqueItemCount="0"
    :showValue="showValue"
    @change="handleChange3"
  >
  </mapgis-ui-classification-setting>
  <a-divider orientation="left">只有配置没有值</a-divider>
  <mapgis-ui-classification-setting v-model:items="onlyConfigItems" configLabel="颜色" @change="handleChange4">
  </mapgis-ui-classification-setting>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const showValue = ref(true)

const rangeItems = ref([
  { min: 0, max: 60, config: 'rgba(244, 67, 54, 0.5)' },
  { min: 60, max: 120, config: 'rgba(233, 30, 99, 0.5)' },
  { min: 120, max: 180, config: 'rgba(156, 39, 176, 0.5)' },
  { min: 180, max: 240, config: 'rgba(255, 235, 59, 0.5)' },
  { min: 240, max: 300, config: 'rgba(96, 125, 139, 0.5)' },
  { min: 300, max: 360, config: 'rgba(76, 175, 80, 0.5)' }
])

const uniqueStringItems = ref([
  { unique: '60', config: 'rgba(244, 67, 54, 0.5)' },
  { unique: '120', config: 'rgba(233, 30, 99, 0.5)' },
  { unique: '180', config: 'rgba(156, 39, 176, 0.5)' },
  { unique: '240', config: 'rgba(255, 235, 59, 0.5)' },
  { unique: '300', config: 'rgba(96, 125, 139, 0.5)' },
  { unique: '360', config: 'rgba(76, 175, 80, 0.5)' }
])

const uniqueNumberItems = ref([
  { unique: 60, config: 'rgba(244, 67, 54, 0.5)' },
  { unique: 120, config: 'rgba(233, 30, 99, 0.5)' },
  { unique: 180, config: 'rgba(156, 39, 176, 0.5)' },
  { unique: 240, config: 'rgba(255, 235, 59, 0.5)' },
  { unique: 300, config: 'rgba(96, 125, 139, 0.5)' },
  { unique: 360, config: 'rgba(76, 175, 80, 0.5)' }
])

const onlyConfigItems = ref([
  'rgba(244, 67, 54, 0.5)',
  'rgba(233, 30, 99, 0.5)',
  'rgba(156, 39, 176, 0.5)',
  'rgba(255, 235, 59, 0.5)',
  'rgba(96, 125, 139, 0.5)',
  'rgba(76, 175, 80, 0.5)'
])

function handleChange1(items) {
  console.log('rangeItems', items)
}

function handleChange2(items) {
  console.log('uniqueStringItems', items)
}

function handleChange3(items) {
  console.log('uniqueNumberItems', items)
}

function handleChange4(items) {
  console.log('onlyConfigItems', items)
}
</script>
