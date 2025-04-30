<template>
  <a-card
    :bordered="bordered"
    :loading="loading"
    :class="[ns.b(), boxShadow && ns.m('box-shadow'), size && ns.m(size)]"
  >
    <template #title>
      <slot name="title">{{ title }} </slot>
    </template>
    <template #extra>
      <slot name="commands">
        <mapgis-ui-toolbar-command-group>
          <mapgis-ui-toolbar-command
            v-for="command in commands"
            :key="command.title"
            :title="command.title"
            :icon="command.icon"
            :size="size"
            @click="command.method(command)"
          />
        </mapgis-ui-toolbar-command-group>
      </slot>
    </template>
    <slot></slot>
  </a-card>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { commandCardProps, commandCardEmits } from './types'
import { useCommandCard } from './use-command-card'

defineOptions({
  name: 'MapgisUiCommandCard'
})

const props = defineProps(commandCardProps)
const emit = defineEmits(commandCardEmits)

const ns = useNamespace('ui-command-card')

const {} = useCommandCard(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
