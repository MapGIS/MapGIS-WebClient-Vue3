<template>
  <div :class="[ns.b(), size && ns.m(`${size}`)]">
    <a-row>
      <a-col :span="labelCol" :class="[ns.e('label'), size && ns.em('label', `${size}`)]">
        <slot name="label">
          <a-tooltip :title="label">
            <label>{{ label }}</label>
          </a-tooltip>
        </slot>
      </a-col>
      <a-col :span="wrapperCol">
        <mapgis-ui-color-picker
          :color="color"
          :showColorText="showColorText"
          :disableAlpha="disableAlpha"
          :colorFormat="colorFormat"
          :size="size"
          :disableConfirm="disableConfirm"
          :colorStyle="colorStyle"
          @update:color="$emit('update:color', $event)"
          @change="$emit('change', $event)"
        />
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { colorPickPanelProps, colorPickPanelEmits } from './types'
import { useColorPickPanel } from './use-color-pick-panel'

defineOptions({
  name: 'MapgisUiColorPickPanel'
})

const props = defineProps(colorPickPanelProps)
const emit = defineEmits(colorPickPanelEmits)

const ns = useNamespace('ui-color-pick-panel')

const {} = useColorPickPanel(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
