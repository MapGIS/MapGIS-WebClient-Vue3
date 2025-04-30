<template>
  <div
    :class="[
      ns.b(),
      background && ns.m('background'),
      size && ns.m(`${size}`),
      hasTopMargin && ns.m('has-top-margin'),
      hasBottomMargin && ns.m('has-bottom-margin'),
      hasLeftMargin && ns.m('has-left-margin'),
      hasRightMargin && ns.m('has-right-margin'),
      isTitleBold && ns.m('title-bold')
    ]"
  >
    <span v-if="$slots.front" :class="ns.e('front')">
      <slot name="front"></slot>
    </span>
    <span :class="ns.e('title')">
      <slot name="title">{{ title }}</slot>
    </span>
    <span>
      <slot name="tooltip">
        <a-tooltip v-if="tooltip" placement="top">
          <template #title>
            <span>{{ tooltip }}</span>
          </template>
          <mapgis-ui-iconfont type="mapgis-info" />
        </a-tooltip>
      </slot>
    </span>
    <span :class="ns.e('handle')">
      <slot name="handle"></slot>
    </span>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { groupTabProps, groupTabEmits } from './types'
import { useGroupTab } from './use-group-tab'

defineOptions({
  name: 'MapgisUiGroupTab'
})

const props = defineProps(groupTabProps)
const emit = defineEmits(groupTabEmits)

const ns = useNamespace('ui-group-tab')

const {} = useGroupTab(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
