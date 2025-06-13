<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('title')]" v-show="showTitle">
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('style_icon')]" @click="closePanel" />
      符号设置
    </div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="颜色">
        <a-row>
          <div :class="[ns.e('choose_symbol')]">
            <mapgis-ui-color-picker
              v-model:color="symbol.color"
              :class="[ns.e('color_picker')]"
              :disableAlpha="false"
              :showColorText="false"
              @change="changeColor"
            />
            <div :class="[ns.e('color_used')]">
              <div
                @click="useColor(usedColors[2])"
                :style="{ backgroundColor: usedColors[2] }"
                :class="[ns.e('color_used_item')]"
              ></div>
              <div
                @click="useColor(usedColors[1])"
                :style="{ backgroundColor: usedColors[1], marginLeft: '26px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
              <div
                @click="useColor(usedColors[0])"
                :style="{ backgroundColor: usedColors[0], marginLeft: '52px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
            </div>
            <mapgis-ui-iconfont @click="clearColor" type="mapgis-shanchu1" :class="[ns.e('icon')]" />
          </div>
        </a-row>
      </a-form-item>
      <a-form-item label="线宽">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.width"
              :class="[ns.e('opacity_slider')]"
              :min="1"
              :max="10"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.width"
              :min="1"
              :max="100"
              :controls="false"
              addon-after="像素"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="样式">
        <a-row>
          <a-col :span="24">
            <a-select @change="changeSymbol" v-model:value="symbol.style" :class="[ns.e('choose_line_style')]">
              <a-select-option v-for="style in lineStyles" :value="style" :key="style">
                <div
                  :class="[ns.e('base_line')]"
                  :style="{ backgroundImage: 'url(' + stylePictures[style + '_line'] + ')' }"
                ></div>
              </a-select-option>
            </a-select>
          </a-col>
        </a-row>
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { simpleLineSymbolProps, simpleLineSymbolEmits } from './types'
import { useSimpleLineSymbol } from './use-simple-line-symbol'

defineOptions({
  name: 'MapgisSimpleLineSymbol'
})

const props = defineProps(simpleLineSymbolProps)
const emit = defineEmits(simpleLineSymbolEmits)

const ns = useNamespace('layer-style')

const {
  symbol,
  lineStyles,
  usedColors,
  stylePictures,
  showTitle,
  closePanel,
  useColor,
  clearColor,
  changeColor,
  changeSymbol
} = useSimpleLineSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
