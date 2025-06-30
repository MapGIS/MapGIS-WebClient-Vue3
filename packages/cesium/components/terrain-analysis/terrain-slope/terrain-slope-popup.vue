<template>
  <div :class="[ns.b()]">
    <div :class="ns.e('header')">
      <iconfont type="mapgis-close" :class="ns.em('header', 'close')" @click="closePopup()"></iconfont>
    </div>
    <div :class="ns.e('content')">
      <div>{{ `坡度：${slopeAngle}` }}</div>
      <div>{{ `坡向：${aspectAngle}` }}</div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import Iconfont from '../../../../ui/components/general/iconfont'

defineProps({
  slopeAngle: {
    type: String
  },
  aspectAngle: {
    type: String
  },
  closePopup: {
    type: Function
  }
})

const ns = useNamespace('3d-terrain-slope-popup')
</script>

<style scoped lang="less">
.mapgis-3d-terrain-slope-popup {
  width: 160px;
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
