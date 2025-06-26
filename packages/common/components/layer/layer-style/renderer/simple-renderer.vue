<template>
  <div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <div>
        <a-form-item label="符号类型">
          <a-row :class="[ns.e('renderer_select')]">
            <a-col :span="24">
              <a-select :value="renderer.symbol.type" @change="_changeSymbolType($event)">
                <a-select-option
                  v-for="symbolType in supportSymbolTypes"
                  :key="symbolType.value"
                  :value="symbolType.value"
                  >{{ symbolType.name }}</a-select-option
                >
              </a-select>
            </a-col>
          </a-row>
        </a-form-item>
        <mapgis-symbol-style :symbol="renderer.symbol" @change="_symbolChanged" />
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { simpleRendererProps, simpleRendererEmits } from '../types'
import { useSimpleRenderer } from './use-simple-renderer'

defineOptions({
  name: 'MapgisSimpleRenderer'
})

const props = defineProps(simpleRendererProps)
const emit = defineEmits(simpleRendererEmits)

const ns = useNamespace('layer-style')

const { renderer, supportSymbolTypes, _symbolChanged, _changeSymbolType } = useSimpleRenderer(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
