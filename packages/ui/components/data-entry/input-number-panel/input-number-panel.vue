<template>
  <div :class="[ns.b(), size && ns.m(`${size}`)]" :style="panelStyle">
    <div v-if="size == 'large'">
      <a-row>
        <a-col v-bind="labelCol" :class="ns.e('left')">
          <div :class="[ns.em('left', 'label'), isLabelBold && ns.em('left', 'label-bold')]">
            {{ label }}
            <a-tooltip v-if="tooltip">
              <template #title>{{ tooltip }}</template>
              <mapgis-ui-iconfont type="mapgis-info-circle" />
            </a-tooltip>
          </div>
        </a-col>
        <a-col v-bind="wrapperCol" :class="ns.e('right-range')">
          <div
            v-show="rangeShow"
            :class="[ns.em('right-range', 'right'), ns.em('right-range', 'range')]"
            :title="range[0] + ' ~ ' + range[1]"
          >
            {{ range[0] }} ~ {{ range[1] }}
          </div>
        </a-col>
      </a-row>
      <a-row>
        <a-col v-show="slider" v-bind="labelCol" :class="ns.e('left')">
          <a-slider v-model:value="number" :min="range[0]" :max="range[1]" :step="step"> </a-slider>
        </a-col>
        <a-col v-bind="slider ? wrapperCol : { span: 24 }" :class="[slider && ns.e('right-panel')]">
          <a-input-number
            v-model:value="number"
            autoWidth
            :class="ns.em('right-panel', 'right')"
            :min="range[0]"
            :max="range[1]"
            :step="step"
            :disabled="disabled"
            :addonAfter="addonAfter"
            :addonBefore="addonBefore"
          >
            <template #addonAfter v-if="$slots.addonAfter">
              <slot name="addonAfter">{{ addonAfter }} </slot>
            </template>
            <template #addonBefore v-if="$slots.addonBefore">
              <slot name="addonBefore">{{ addonBefore }} </slot>
            </template>
          </a-input-number>
        </a-col>
      </a-row>
    </div>
    <a-row v-if="size == 'small'">
      <a-col v-bind="labelCol" :class="[slider && ns.e('left'), tooltip && ns.em('left', 'tooltip')]">
        <a-slider
          v-if="slider"
          v-model:value="number"
          :class="ns.em('left', 'slider')"
          :min="range[0]"
          :max="range[1]"
          :step="step"
        >
        </a-slider>
        <a-space>
          <div :class="[ns.em('left', 'label'), isLabelBold && ns.em('left', 'label-bold')]">
            <a-tooltip v-if="tooltip">
              <template #title>{{ tooltip }}</template>
              <mapgis-ui-iconfont type="mapgis-info-circle" />
            </a-tooltip>
            {{ label }}
          </div>
          <div v-show="rangeShow" :class="ns.em('left', 'range')">{{ range[0] }} ~ {{ range[1] }}</div>
        </a-space>
      </a-col>
      <a-col v-bind="wrapperCol">
        <a-input-number
          v-model:value="number"
          autoWidth
          :min="range[0]"
          :max="range[1]"
          :step="step"
          :disabled="disabled"
          size="small"
          :addonAfter="addonAfter"
          :addonBefore="addonBefore"
        >
          <template #addonAfter v-if="$slots.addonAfter">
            <slot name="addonAfter">{{ addonAfter }} </slot>
          </template>
          <template #addonBefore v-if="$slots.addonBefore">
            <slot name="addonBefore">{{ addonBefore }} </slot>
          </template>
        </a-input-number>
      </a-col>
    </a-row>
    <a-row v-if="size == 'medium'">
      <a-col v-bind="labelCol" :class="ns.e('left')">
        <a-space>
          <div :class="[ns.em('left', 'label'), isLabelBold && ns.em('left', 'label-bold')]">
            {{ label }}
            <a-tooltip v-if="tooltip">
              <template #title>{{ tooltip }}</template>
              <mapgis-ui-iconfont type="mapgis-info-circle" />
            </a-tooltip>
          </div>
          <div v-show="rangeShow" :class="ns.em('left', 'range')">{{ range[0] }} ~ {{ range[1] }}</div>
        </a-space>
      </a-col>
      <a-col v-bind="wrapperCol">
        <a-row v-if="slider" type="flex" align="middle">
          <a-col :span="12">
            <a-slider v-model:value="number" :min="range[0]" :max="range[1]" :step="step" />
          </a-col>
          <a-col :span="12">
            <a-input-number
              v-model:value="number"
              :min="range[0]"
              :max="range[1]"
              :step="step"
              :disabled="disabled"
              :addonAfter="addonAfter"
              :addonBefore="addonBefore"
            >
              <template #addonAfter v-if="$slots.addonAfter">
                <slot name="addonAfter">{{ addonAfter }} </slot>
              </template>
              <template #addonBefore v-if="$slots.addonBefore">
                <slot name="addonBefore">{{ addonBefore }} </slot>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
        <a-input-number
          v-else
          v-model:value="number"
          :min="range[0]"
          :max="range[1]"
          :step="step"
          :disabled="disabled"
          :addonAfter="addonAfter"
          :addonBefore="addonBefore"
        >
          <template #addonAfter v-if="$slots.addonAfter">
            <slot name="addonAfter">{{ addonAfter }} </slot>
          </template>
          <template #addonBefore v-if="$slots.addonBefore">
            <slot name="addonBefore">{{ addonBefore }} </slot>
          </template>
        </a-input-number>
      </a-col>
    </a-row>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { inputNumberPanelProps, inputNumberPanelEmits } from './types'
import { useInputNumberPanel } from './use-input-number-panel'

defineOptions({
  name: 'MapgisUiInputNumberPanel'
})

const props = defineProps(inputNumberPanelProps)
const emit = defineEmits(inputNumberPanelEmits)

const ns = useNamespace('ui-input-number-panel')

const { number } = useInputNumberPanel(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
