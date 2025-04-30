<template>
  <div :class="[ns.b(), size && ns.m(`${size}`)]" :style="{ ...colorStyle }">
    <a-popover v-model:open="visible" trigger="click">
      <template #content>
        <Sketch :disableAlpha="disableAlpha" :modelValue="pickColor" @update:modelValue="onColorChange" />
        <div v-if="!disableConfirm" :class="ns.e('content-bottom')">
          <div :class="ns.em('content-bottom', 'previews')">
            <span>新的</span>
            <div :style="{ backgroundColor: pickColor }"></div>
            <div :style="{ backgroundColor: defaultColor }"></div>
            <span>当前</span>
          </div>
          <div :class="ns.em('content-bottom', 'btns')">
            <a-button size="small" @click="handleConfirmCancel">取消</a-button>
            <a-button type="primary" size="small" @click="handleConfirmOk">确定</a-button>
          </div>
        </div>
      </template>
      <a-row :class="ns.e('color-row')">
        <span v-if="hasAddonBefore" :class="ns.em('color-row', 'addon-before')">
          <slot name="addonBefore">{{ addonBefore }}</slot>
        </span>
        <div
          :class="ns.e('color-container')"
          :style="{
            padding: showBorder ? '4px 8px' : '0',
            border: showBorder ? '1px solid var(--mapgis-color-border-secondary)' : 'none',
            flex: '1',
            'border-radius': hasAddonBefore
              ? '0 calc(var(--mapgis-border-radius) * 1px) calc(var(--mapgis-border-radius) * 1px) 0px'
              : 'calc(var(--mapgis-border-radius) * 1px)'
          }"
        >
          <div
            :title="color"
            :class="ns.em('color-container', 'color-div')"
            :style="{
              background: pickColor,
              width: showColorText ? '16px' : '100%',
              height: '16px'
            }"
          />
          <div v-if="showColorText" :class="ns.em('color-container', 'color-text')" style="margin-left: 8px">
            {{ color }}
          </div>
        </div>
      </a-row>
    </a-popover>
  </div>
</template>

<script setup lang="ts">
import { Sketch } from '@ckpack/vue-color'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { colorPickerProps, colorPickerEmits } from './types'
import { useColorPicker } from './use-color-picker'

defineOptions({
  name: 'MapgisUiColorPicker'
})

const props = defineProps(colorPickerProps)
const emit = defineEmits(colorPickerEmits)

const ns = useNamespace('ui-color-picker')

const { defaultColor, pickColor, visible, hasAddonBefore, onColorChange, handleConfirmOk, handleConfirmCancel } =
  useColorPicker(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
