<template>
  <div :class="[ns.b()]">
    <div :class="ns.e('header')">
      <iconfont type="mapgis-close" :class="ns.em('header', 'close')" @click="closePopup()"></iconfont>
    </div>
    <div :class="ns.e('content')">
      <div>{{ `光照时间：${timeInSun}分钟` }}</div>
      <div>{{ `阴影时间：${timeInShadow}分钟` }}</div>
      <div>{{ `阴影率：${(shadowRatio * 100).toFixed(2)}%` }}</div>
      <div>{{ `经度：${longitude.toFixed(8)}` }}</div>
      <div>{{ `纬度：${latitude.toFixed(8)}` }}</div>
      <div>{{ `高度：${height.toFixed(8)}` }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import Iconfont from '../../../../ui/components/general/iconfont'

defineProps({
  timeInSun: {
    type: Number
  },
  timeInShadow: {
    type: Number
  },
  shadowRatio: {
    type: Number
  },
  longitude: {
    type: Number
  },
  latitude: {
    type: Number
  },
  height: {
    type: Number
  },
  closePopup: {
    type: Function
  }
})

const ns = useNamespace('3d-shadow-popup')
</script>

<style scoped lang="less">
.mapgis-3d-shadow-popup {
  width: 200px;
  padding: 8px;
  font-size: 14px;
  color: var(--mapgis-color-text);
  background: var(--mapgis-color-bg-container);
  border-radius: 4px;
  &__header {
    width: 100%;
    &--close {
      float: right;
      font-size: 16px;
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
  }

  &__content {
    margin-top: 4px;
    > div {
      padding: 2px 0;
    }
  }
}
</style>
