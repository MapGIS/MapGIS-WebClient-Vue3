<template>
  <div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <div>
        <a-form-item label="默认符号">
          <a-row :class="[ns.e('renderer_select')]">
            <a-col :span="24">
              <a-select :value="renderer.defaultSymbol.type" @change="_changeDefaultSymbolType($event)">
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
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="默认符号设置">
            <mapgis-symbol-style :symbol="renderer.defaultSymbol" @change="_changeDefaultSymbol" />
          </a-collapse-panel>
        </a-collapse>
        <a-collapse expandIconPosition="end">
          <a-collapse-panel :header="renderer.field + '字段'" style="position: relative">
            <mapgis-ui-iconfont :class="[ns.e('add_info_icon')]" type="mapgis-plus" @click="_addInfo" />
            <template v-for="uniqueValueInfo in renderer.uniqueValueInfos" :key="uniqueValueInfo.id">
              <a-row>
                <a-col :span="2">
                  <div
                    :class="[ns.e('symbol_icon')]"
                    :style="{ borderBottom: '14px solid ' + _toCssRGBAString(uniqueValueInfo.symbol.color) }"
                    @click="editFieldValue = uniqueValueInfo.value"
                  ></div>
                </a-col>
                <a-col v-if="!uniqueValueInfo.isEdit" :span="20">
                  {{ uniqueValueInfo.value }}
                </a-col>
                <a-col v-if="uniqueValueInfo.isEdit" :span="14">
                  <a-input size="small" v-model:value="uniqueValueInfo.value" />
                </a-col>
                <a-col v-if="uniqueValueInfo.isEdit" :span="6" style="text-align: center">
                  <a-button size="small" type="primary" @click="_saveInfo(uniqueValueInfo)">确定</a-button>
                </a-col>
                <a-col :span="1">
                  <mapgis-ui-iconfont
                    :class="[ns.e('style_icon')]"
                    type="mapgis-x"
                    style="padding-top: 5px; margin-left: 7px"
                    @click="_deleteInfo(uniqueValueInfo.value)"
                  />
                </a-col>
              </a-row>
              <mapgis-symbol-style
                v-if="editFieldValue === uniqueValueInfo.value"
                :symbol="renderer.defaultSymbol"
                @change="_symbolChanged($event, uniqueValueInfo)"
              />
            </template>
          </a-collapse-panel>
        </a-collapse>
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { uniqueValueRendererProps, uniqueValueRendererEmits } from '../types'
import { useUniqueValueRenderer } from './use-unique-value-renderer'

defineOptions({
  name: 'MapgisUniqueValueRenderer'
})

const props = defineProps(uniqueValueRendererProps)
const emit = defineEmits(uniqueValueRendererEmits)

const ns = useNamespace('layer-style')

const {
  renderer,
  supportSymbolTypes,
  editFieldValue,
  _changeDefaultSymbolType,
  _toCssRGBAString,
  _deleteInfo,
  _addInfo,
  _saveInfo,
  _symbolChanged,
  _changeDefaultSymbol
} = useUniqueValueRenderer(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
