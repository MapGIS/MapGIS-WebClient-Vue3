<template>
  <div :class="[ns.b()]">
    <mapgis-ui-group-tab
      v-if="showLabel"
      :title="label"
      :tooltip="tooltip"
      :isTitleBold="isTitleBold"
      :hasTopMargin="hasTopMargin"
      :hasBottomMargin="hasBottomMargin"
    >
      <template #handle>
        <a-switch
          v-if="size === 'default'"
          v-model:checked="_checked"
          :disabled="disabled"
          :class="ns.e('switch')"
          checked-children="开启"
          un-checked-children="关闭"
          @change="changeChecked"
        >
        </a-switch>
        <a-switch
          v-else
          v-model:checked="_checked"
          :disabled="disabled"
          :class="ns.em('switch', 'small')"
          size="small"
          @change="changeChecked"
        >
        </a-switch>
      </template>
    </mapgis-ui-group-tab>
    <mapgis-ui-group-tab v-if="!showLabel" title="" :hasTopMargin="hasTopMargin" :hasBottomMargin="hasBottomMargin">
      <template #front>
        <a-switch
          v-if="size === 'default'"
          v-model:checked="_checked"
          :class="ns.e('switch')"
          checked-children="开启"
          un-checked-children="关闭"
          @change="changeChecked"
        >
        </a-switch>
        <a-switch
          v-else
          v-model:checked="_checked"
          :class="ns.em('switch', 'small')"
          size="small"
          @change="changeChecked"
        >
        </a-switch>
      </template>
    </mapgis-ui-group-tab>
    <a-form :layout="layout" v-bind="formItemLayout" labelAlign="left" :colon="colon">
      <div
        v-show="$slots.default && _checked"
        :class="ns.e('parameter')"
        :style="{ height: maxHeight, maxHeight: maxHeight, overflowY: maxHeight == 'fit-content' ? 'hidden' : 'auto' }"
      >
        <slot />
      </div>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { switchPanelProps, switchPanelEmits } from './types'
import { useSwitchPanel } from './use-switch-panel'

defineOptions({
  name: 'MapgisUiSwitchPanel'
})

const props = defineProps(switchPanelProps)
const emit = defineEmits(switchPanelEmits)

const ns = useNamespace('ui-switch-panel')

const { _checked, maxHeight, formItemLayout, changeChecked } = useSwitchPanel(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
