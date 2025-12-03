<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <div v-if="!props.rootServerUrl || props.rootServerUrl === ''">
        <a-form-item label="根目录服务地址">
          <a-input v-model:value="rootServerUrl" placeholder="请输入根目录服务" />
        </a-form-item>
        <a-form-item label="tokenKey">
          <a-input v-model:value="tokenKey" placeholder="请输入tokenKey" />
        </a-form-item>
        <a-form-item label="tokenValue">
          <a-input v-model:value="tokenValue" placeholder="请输入tokenValue" />
        </a-form-item>
        <a-form-item label="token携带位置">
          <a-radio-group v-model:value="tokenPosition">
            <a-radio :value="TokenAttachType.url">url</a-radio>
            <a-radio :value="TokenAttachType.header">headers</a-radio>
          </a-radio-group>
        </a-form-item>
      </div>
      <a-form-item v-if="!props.serviceType && !props.layerType" label="服务类型">
        <a-select v-model:value="serviceType">
          <a-select-option v-for="{ label, value } in serviceTypeOptions" :key="value" :value="value">
            {{ label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="服务地址">
        <div ref="containerRef">
          <a-input-group class="custom-input-group-compact" compact>
            <a-input v-model:value="serviceUrl" @focus="onInputFocus" :title="serviceUrl"> </a-input>
            <a-button>
              <template #icon>
                <mapgis-ui-iconfont :type="btnIcon" @click="changeTreeShow"></mapgis-ui-iconfont
              ></template>
            </a-button>
            <a-button>
              <template #icon>
                <mapgis-ui-iconfont type="mapgis-search" @click="searchByKey"></mapgis-ui-iconfont
              ></template>
            </a-button>
          </a-input-group>
          <!-- 使用 teleport 将 a-card 渲染到 body 下，仿a-select -->
          <teleport to="body" v-show="showTree">
            <a-card class="custom-service-select-card" :style="cardStyle" v-show="showTree">
              <a-tree size="small" :tree-data="treeData" @select="selectServiceName">
                <template #title="{ title }">
                  <span class="tree-node-title" :title="title">
                    {{ title }}
                  </span>
                </template>
              </a-tree>
            </a-card>
          </teleport>
        </div>
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { serviceSelectProps, serviceSelectEmits } from './types'
import { useServiceSelect } from './use-service-select'
import { TokenAttachType } from '@mapgis/webclient-common'

defineOptions({
  name: 'MapgisServiceSelect'
})

const containerRef = ref(null)

const props = defineProps(serviceSelectProps)
const emit = defineEmits(serviceSelectEmits)

const ns = useNamespace('service-select')

const {
  rootServerUrl,
  tokenKey,
  tokenValue,
  tokenPosition,
  serviceType,
  serviceNameKey,
  serviceTypeOptions,
  serviceUrl,
  treeData,
  showTree,
  btnIcon,
  cardStyle,
  onInputFocus,
  changeTreeShow,
  selectServiceName,
  searchByKey
} = useServiceSelect(props, emit, containerRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
