<template>
  <mapgis-ui-classification-setting
    :items="items"
    :class="[ns.b()]"
    :configLabel="configLabel"
    :valueLabel="valueLabel"
    :uniqueValue="uniqueValue"
    :showValue="showValue"
    :minUniqueItemCount="minUniqueItemCount"
    :minRangeItemCount="minRangeItemCount"
    :valueReadonly="valueReadonly"
    :uniqueItemCountEditable="uniqueItemCountEditable"
    :rangeItemCountEditable="rangeItemCountEditable"
    :configColumnWidth="configColumnWidth"
    @update:items="emit('update:items', $event)"
    @change="emit('change', $event)"
  >
    <template #config="{ record }">
      <mapgis-ui-color-picker v-model:color="record.config" :disableAlpha="false" :showColorText="false" />
    </template>
  </mapgis-ui-classification-setting>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { colorsSettingProps, colorsSettingEmits } from './types'
import { useColorsSetting } from './use-colors-setting'

defineOptions({
  name: 'MapgisUiColorsSetting'
})

const props = defineProps(colorsSettingProps)
const emit = defineEmits(colorsSettingEmits)

const ns = useNamespace('ui-colors-setting')

const {} = useColorsSetting(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
