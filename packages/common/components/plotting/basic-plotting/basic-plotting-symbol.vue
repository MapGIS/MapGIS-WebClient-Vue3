<template>
  <div :class="[ns.b()]">
    <div v-if="!props.showSelectSymbol" :class="[ns.e('current')]">
      <a-form-item label="当前符号" :colon="false" :style="{ margin: '12px 0 10px' }">
        <div :class="[ns.em('current', 'select')]" @click="toggleSelectSymbolShow(true)">
          <shape-render v-if="props.sketchSymbol" :shape="props.sketchSymbol" />
          <mapgis-ui-icon-identity
            :class="[ns.e('current'), ns.em('current', 'icon')]"
            icon="mapgis-right"
            :width="14"
            :height="14"
          ></mapgis-ui-icon-identity>
        </div>
      </a-form-item>
      <p :class="[ns.em('current', 'setting')]" @click="openEditPage">默认符号参数设置</p>
    </div>
    <div v-else="props.showSelectSymbol" :class="[ns.e('select')]">
      <a-flex :class="[ns.e('header')]" align="center">
        <mapgis-ui-icon-identity
          title="编辑"
          :class="[ns.em('header', 'icon')]"
          icon="mapgis-chevron-left"
          :width="24"
          :height="24"
          @click="toggleSelectSymbolShow(false)"
        >
        </mapgis-ui-icon-identity>
        <span>更改符号</span>
      </a-flex>
      <a-form-item label="符号分类">
        <a-select v-model:value="symbolType">
          <a-select-option v-for="(option, index) in currentSymbolOptions" :key="index" :value="option.value">
            {{ option.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <div v-if="props.sketchSymbol" :class="[ns.em('current', 'list')]">
        <a-flex wrap="wrap" gap="small">
          <div
            v-for="(type, index) in currentShapeTypeList"
            :key="index"
            :class="[ns.em('current', 'list_item'), props.sketchSymbol.style === type ? 'active' : '']"
            @click="handleSelectSymbol(type)"
          >
            <shape-render :shapeType="type" :size="20" :shape="props.sketchSymbol" :index="index" />
          </div>
        </a-flex>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { useBasicPlottingSymbol } from './use-basic-plotting-symbol'
import { basicPlottingSymbolEmits, basicPlottingSymbolProps } from './types'
import ShapeRender from './symbol-svg/shape-render.vue'

defineOptions({
  name: 'MapgisBasicPlottingSymbol'
})

const props = defineProps(basicPlottingSymbolProps)
const emit = defineEmits(basicPlottingSymbolEmits)

const ns = useNamespace('basic-plotting-symbol')

const {
  symbolType,
  currentSymbolOptions,
  currentShapeTypeList,
  handleSelectSymbol,
  openEditPage,
  toggleSelectSymbolShow
} = useBasicPlottingSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
