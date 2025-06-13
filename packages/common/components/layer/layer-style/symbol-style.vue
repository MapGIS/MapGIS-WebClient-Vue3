<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('title')]">
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('style_icon')]" @click="closePanel" />
      返回
    </div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-row>
        <a-col :span="4" style="padding-top: 16px">类别</a-col>
        <a-col :span="20">
          <a-select v-model:value="symbolStyleType" :class="[ns.e('choose_style')]">
            <a-select-option value="solid">纯色填充</a-select-option>
            <a-select-option value="basic">形状填充</a-select-option>
          </a-select>
          <mapgis-ui-iconfont
            v-show="symbolStyleType !== 'solid'"
            type="mapgis-table"
            @click="layoutType = 'table'"
            :class="[ns.e('choose_icon')]"
          />
          <mapgis-ui-iconfont
            v-show="symbolStyleType !== 'solid'"
            type="mapgis-unorderedlist"
            @click="layoutType = 'list'"
            :class="[ns.e('choose_icon')]"
          />
        </a-col>
      </a-row>
    </mapgis-ui-setting-form>
    <div>
      <a-row v-show="symbolStyleType === 'solid'">
        <div
          :class="[ns.e('solid_style'), activeStyle === 'solid' ? ns.e('active_style') : null]"
          :style="{ backgroundColor: symbol.color }"
          @click="styleChanged({ style: 'solid', name: '纯色', value: 'solid' })"
        ></div>
      </a-row>
      <a-row
        v-show="symbolStyleType === 'basic' && layoutType === 'list'"
        v-for="symbolStyle in symbolStyles"
        :key="symbolStyle.style"
      >
        <a-col :span="4">
          <div
            :class="[
              ns.e('base' + symbolTypeClass),
              ns.e(symbolStyle.style + symbolTypeClass),
              activeStyle === symbolStyle.style ? ns.e('active_style') : null
            ]"
            :style="{ backgroundImage: 'url(' + stylePictures[symbolStyle.style + symbolTypeClass] + ')' }"
            @click="styleChanged(symbolStyle)"
          ></div>
        </a-col>
        <a-col :span="20" :class="[ns.e('style_label')]"> {{ symbolStyle.name }} </a-col>
        <a-divider :class="[ns.e('style_label_divider')]" />
      </a-row>
      <a-row v-show="symbolStyleType === 'basic' && layoutType === 'table'">
        {{ stylePictures['vertical-fill'] }}
        <div
          v-for="symbolStyle in symbolStyles"
          :title="symbolStyle.name"
          :key="symbolStyle.style"
          :class="[
            ns.e('base' + symbolTypeClass),
            ns.e(symbolStyle.style + symbolTypeClass),
            activeStyle === symbolStyle.style ? ns.e('active_style') : null
          ]"
          :style="{ backgroundImage: 'url(' + stylePictures[symbolStyle.style + symbolTypeClass] + ')' }"
          @click="styleChanged(symbolStyle)"
        ></div>
      </a-row>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleProps, symbolStyleEmits } from './types'
import { useSymbolStyle } from './use-symbol-style'

defineOptions({
  name: 'MapgisSymbolStyle'
})

const props = defineProps(symbolStyleProps)
const emit = defineEmits(symbolStyleEmits)

const ns = useNamespace('layer-style')

const {
  symbolStyles,
  layoutType,
  symbolTypeClass,
  symbolStyleType,
  stylePictures,
  activeStyle,
  styleChanged,
  closePanel
} = useSymbolStyle(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
