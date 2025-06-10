<template>
  <a-menu>
    <!-- 基本操作 -->
    <a-menu-item
      v-for="config in normalConfigs"
      :key="config.id"
      @click="_clickAction(config, _getActionPayload(layerTreeItem))"
    >
      <mapgis-ui-iconfont :type="config.icon" />
      <span :class="ns.e('menu_label')"> {{ config.label }} </span>
    </a-menu-item>
    <!-- 分割线 -->
    <a-menu-divider />
    <!-- 属性设置操作 -->
    <a-menu-item
      v-for="config in settingConfigs"
      :key="config.id"
      @click="_clickAction(config, _getActionPayload(layerTreeItem))"
    >
      <mapgis-ui-iconfont :type="config.icon" />
      <span :class="ns.e('menu_label')"> {{ config.label }} </span>
    </a-menu-item>
    <!-- 分割线 -->
    <a-menu-divider />
    <!-- 图层顺序调整操作 -->
    <a-menu-item
      v-for="config in reorderConfigs"
      :key="config.id"
      @click="_clickAction(config, _getActionPayload(layerTreeItem))"
    >
      <mapgis-ui-iconfont :type="config.icon" />
      <span :class="ns.e('menu_label')">
        {{ config.label }}
      </span>
    </a-menu-item>
    <!-- 删除图层操作 -->
    <a-menu-item v-if="deleteConfig" @click="_clickAction(deleteConfig, _getActionPayload(layerTreeItem))">
      <mapgis-ui-iconfont :type="deleteConfig.icon" :class="[ns.e('menu_label_red')]" />
      <span :class="[ns.e('menu_label'), ns.e('menu_label_red')]">
        {{ deleteConfig.label }}
      </span>
    </a-menu-item>
  </a-menu>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerManagerTreeMenuProps, layerManagerTreeMenuEmits } from '../types'
import { useLayerManagerTreeMenu } from './use-layer-manager-tree'
import { MapgisUIIconfont } from '@mapgis/client-vue-ui-components'
import EditMenuType from '../enum/editMenuType'

defineOptions({
  name: 'MapgisLayerManagerTreeMenu'
})

const props = defineProps(layerManagerTreeMenuProps)
const emit = defineEmits(layerManagerTreeMenuEmits)

const ns = useNamespace('layer-manager')

const { normalConfigs, settingConfigs, deleteConfig, reorderConfigs, layerTreeItem, _getActionPayload, _clickAction } =
  useLayerManagerTreeMenu(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
