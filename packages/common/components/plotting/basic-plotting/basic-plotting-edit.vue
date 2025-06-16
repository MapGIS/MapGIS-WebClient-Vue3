<template>
  <div :class="[ns.b()]">
    <a-flex :class="[ns.e('header')]" align="center">
      <mapgis-ui-icon-identity
        :class="[ns.em('header', 'icon')]"
        icon="mapgis-chevron-left"
        :width="22"
        :height="22"
        @click="goBack"
      >
      </mapgis-ui-icon-identity>
      <span>{{ props.feature ? '要素编辑' : '符号样式' }}</span>
    </a-flex>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item v-if="props.feature" label="要素类型">
        <a-input v-model:value="featureType" disabled />
      </a-form-item>
      <a-form-item v-if="props.feature" label="要素名称">
        <a-input v-model:value="featureName" />
      </a-form-item>
      <a-form-item label="当前符号" :colon="false" :style="{ margin: '12px 0 10px' }">
        <div :class="[ns.em('current', 'select')]">
          <shape-render v-if="currentSymbol" :shape="currentSymbol" />
        </div>
      </a-form-item>
    </mapgis-ui-setting-form>
    <mapgis-symbol-style :symbol="currentSymbol" @change="handleSymbolChange" />
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { useBasicPlottingEdit } from './use-basic-plotting-edit'
import { basicPlottingEditEmits, basicPlottingEditProps } from './types'
import ShapeRender from './symbol-svg/shape-render.vue'

defineOptions({
  name: 'MapgisBasicPlottingEdit'
})

const props = defineProps(basicPlottingEditProps)
const emit = defineEmits(basicPlottingEditEmits)

const ns = useNamespace('basic-plotting-edit')

const { featureName, featureType, currentSymbol, goBack, handleSymbolChange } = useBasicPlottingEdit(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
