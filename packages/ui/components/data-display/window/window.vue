<template>
  <mapgis-ui-placement
    v-show="syncedVisible"
    ref="windowContainerRef"
    :class="[ns.b()]"
    :position="anchor"
    :offset="[currentHorizontalOffset, currentVerticalOffset]"
    :style="style"
    :z-index="zIndex"
  >
    <div
      ref="headerContainerRef"
      :class="[ns.e('header'), shrink && ns.em('header', 'shrink')]"
      :style="{
        cursor: canDragable ? 'all-scroll' : 'auto'
      }"
      @mousedown="onMousedown(onDrag, onBeforeDrag, $event)"
    >
      <div :class="ns.e('title')">
        <slot name="title">{{ title }}</slot>
      </div>
      <slot name="toolbar"> </slot>
      <div :class="ns.e('actions')">
        <mapgis-ui-iconfont
          v-if="shrinkAction"
          :class="ns.em('actions', 'action')"
          :type="shrink ? 'mapgis-up' : 'mapgis-down'"
          @click="shrink = !shrink"
        />
        <mapgis-ui-iconfont
          v-if="fullScreenAction"
          :class="ns.em('actions', 'action')"
          :type="fullScreen ? 'mapgis-fullscreen-exit' : 'mapgis-fullscreen-ant'"
          @click="onFullScreen"
        />
        <mapgis-ui-iconfont
          v-if="closeAction"
          :class="ns.em('actions', 'action')"
          type="mapgis-close"
          @click="onClose"
        />
      </div>
    </div>
    <div
      v-show="!shrink"
      ref="contentContainerRef"
      :class="[ns.e('content'), ns.em('content', 'scroll'), hasPadding && ns.em('content', 'padding')]"
      :style="currentHeightPixel ? null : { 'max-height': maxHeightPixelContent }"
    >
      <slot />
      <div
        v-show="canResizable"
        style="position: absolute; bottom: 2px; right: 2px; cursor: nw-resize; width: 15px; height: 15px"
        @mousedown="onMousedown(onResizeWindow, onBeforeResizeWindow, $event)"
      />
    </div>
  </mapgis-ui-placement>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { windowProps, windowEmits } from './types'
import { useWindow } from './use-window'

defineOptions({
  name: 'MapgisUiWindow'
})

const props = defineProps(windowProps)
const emit = defineEmits(windowEmits)

const ns = useNamespace('ui-window')

const windowContainerRef = ref()
const headerContainerRef = ref()
const contentContainerRef = ref()

const {
  style,
  shrink,
  fullScreen,
  canDragable,
  canResizable,
  syncedVisible,
  currentHorizontalOffset,
  currentVerticalOffset,
  currentHeightPixel,
  maxHeightPixelContent,
  onClose,
  onMousedown,
  onDrag,
  onBeforeDrag,
  onResizeWindow,
  onBeforeResizeWindow,
  onFullScreen
} = useWindow(props, emit, windowContainerRef, headerContainerRef, contentContainerRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
