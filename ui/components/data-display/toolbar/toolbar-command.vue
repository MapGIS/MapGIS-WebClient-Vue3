<template>
  <a-tooltip :key="title" placement="top" :title="title">
    <div
      v-if="isIconIdentity"
      :class="[
        ns.b(),
        active && ns.e('active'),
        disabled && ns.m('disabled'),
        hoverBordered && ns.m('hover-bordered'),
        size && ns.m(`${size}`)
      ]"
      @click="emit('click', $event)"
    >
      <mapgis-ui-icon-identity :icon="icon" />
    </div>
    <mapgis-ui-iconfont
      v-else-if="isMapgisIconfont"
      :class="[
        ns.b(),
        active && ns.e('active'),
        disabled && ns.m('disabled'),
        hoverBordered && ns.m('hover-bordered'),
        size && ns.m(`${size}`)
      ]"
      :type="icon"
      @click="emit('click', $event)"
    />
    <span
      v-else
      :class="[
        ns.b(),
        active && ns.e('active'),
        disabled && ns.m('disabled'),
        hoverBordered && ns.m('hover-bordered'),
        size && ns.m(`${size}`)
      ]"
      @click="emit('click', $event)"
    >
      <slot name="icon"> </slot>
    </span>
  </a-tooltip>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue-ui-utils'
import { toolbarCommandProps, toolbarCommandEmits } from './types'
import { useToolbarCommand } from './use-toolbar-command'

defineOptions({
  name: 'MapgisUiToolbarCommand'
})

const props = defineProps(toolbarCommandProps)
const emit = defineEmits(toolbarCommandEmits)

const ns = useNamespace('ui-toolbar-command')

const { isIconIdentity, isMapgisIconfont } = useToolbarCommand(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
