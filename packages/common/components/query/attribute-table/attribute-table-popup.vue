<template>
  <div :class="[ns.b()]">
    <div :class="ns.e('header')">
      <mapgis-ui-iconfont type="mapgis-close" :class="ns.em('header', 'close')" @click="closePopup()" />
    </div>
    <a-list :class="ns.e('content')" item-layout="horizontal" :data-source="attributes" size="small">
      <template #renderItem="{ item }">
        <a-list-item :class="ns.em('content', 'item')">
          <div :style="{ width: `${nameWidth}px` }" :title="item.name">
            {{ item.name }}
          </div>
          <div :style="{ width: `${valueWidth}px` }" :title="item.value">
            {{ item.value }}
          </div>
        </a-list-item>
      </template>
    </a-list>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'

const props = defineProps({
  feature: {
    type: Object
  },
  nameWidth: {
    type: Number
  },
  valueWidth: {
    type: Number
  },
  closePopup: {
    type: Function
  }
})

const ns = useNamespace('attribute-table-popup')

const attributes = computed(() => {
  return Object.entries(props.feature.attributes).map(([key, value]) => ({
    name: key,
    value: value
  }))
})
</script>

<style lang="less" scoped>
.mapgis-attribute-table-popup {
  max-height: 200px;
  overflow: auto;
  padding: 8px;
  font-size: 14px;
  color: var(--mapgis-color-text);
  background: var(--mapgis-color-bg-container);
  border-radius: 4px;
  position: relative;
  &__header {
    width: 100%;
    &--close {
      position: absolute;
      top: 4px;
      right: 4px;
      font-size: 16px;
      z-index: 1;
      &:hover {
        cursor: pointer;
        color: var(--mapgis-color-primary);
      }
    }
  }

  &__content {
    &--item {
      display: block;
      padding: 0;
      margin: 0;
      font-size: 13px;
      height: 27px;
      line-height: 27px;
      white-space: nowrap;
      div {
        display: inline-block;
        padding: 0 2px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
    }
  }
}
</style>
