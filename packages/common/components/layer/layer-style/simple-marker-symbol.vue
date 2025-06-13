<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('title')]" v-show="showTitle">
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('style_icon')]" @click="closePanel" />
      符号设置
    </div>
    <mapgis-symbol-style
      v-show="showStyle"
      :symbol="symbol"
      @closed="closedSymbolStyle"
      @styleChanged="_styleChanged"
    />
    <mapgis-ui-setting-form
      v-show="!showStyle"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="符号样式">
        <div :class="[ns.e('choose_symbol')]" @click="showStylePanel">
          <div
            v-show="symbol.style === 'circle'"
            :class="[ns.e('style_choosed')]"
            :style="{ backgroundColor: symbol.color }"
          ></div>
          <div
            v-show="symbol.style !== 'solid' && symbol.style !== 'circle'"
            :class="[ns.e('style_choosed')]"
            :style="{ backgroundImage: 'url(' + stylePictureUrl + ')' }"
          ></div>
          <div :class="[ns.e('symbol_name')]">{{ symbolStyleName }}</div>
          <mapgis-ui-iconfont type="mapgis-right" :class="[ns.e('icon')]" />
        </div>
      </a-form-item>
      <a-form-item label="填充颜色">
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
              @click="useHistoryColor(usedColors[2])"
              :style="{ backgroundColor: usedColors[2] }"
              :class="[ns.e('color_used_item')]"
            ></div>
            <div
              @click="useHistoryColor(usedColors[1])"
              :style="{ backgroundColor: usedColors[1], marginLeft: '26px' }"
              :class="[ns.e('color_used_item')]"
            ></div>
            <div
              @click="useHistoryColor(usedColors[0])"
              :style="{ backgroundColor: usedColors[0], marginLeft: '52px' }"
              :class="[ns.e('color_used_item')]"
            ></div>
          </div>
          <mapgis-ui-iconfont @click="clearColor" type="mapgis-shanchu1" :class="[ns.e('icon')]" />
        </div>
      </a-form-item>
      <a-form-item label="半径">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.size"
              :class="[ns.e('opacity_slider')]"
              :min="1"
              :max="100"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.size"
              :min="1"
              :max="100"
              :step="1"
              :controls="false"
              addon-after="像素"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="轮廓颜色">
        <a-row>
          <div :class="[ns.e('choose_symbol')]">
            <mapgis-ui-color-picker
              v-model:color="symbol.outline.color"
              :class="[ns.e('color_picker')]"
              :disableAlpha="false"
              :showColorText="false"
              @change="changeOutlineColor"
            />
            <div :class="[ns.e('color_used')]">
              <div
                :class="[ns.e('color_used_item')]"
                :style="{ backgroundColor: usedLineColors[2] }"
                @click="useOutlineHistoryColor(usedColors[2])"
              ></div>
              <div
                :class="[ns.e('color_used_item')]"
                :style="{ backgroundColor: usedLineColors[1] }"
                style="left: 32px"
                @click="useOutlineHistoryColor(usedColors[1])"
              ></div>
              <div
                :class="[ns.e('color_used_item')]"
                :style="{ backgroundColor: usedLineColors[0] }"
                style="left: 56px"
                @click="useOutlineHistoryColor(usedColors[0])"
              ></div>
            </div>
            <mapgis-ui-iconfont @click="clearOutlineColor" type="mapgis-shanchu1" :class="[ns.e('icon')]" />
          </div>
        </a-row>
      </a-form-item>
      <a-form-item label="轮廓宽度">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.outline.width"
              :class="[ns.e('opacity_slider')]"
              :min="1"
              :max="10"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.outline.width"
              :min="1"
              :max="100"
              :step="1"
              :controls="false"
              addon-after="像素"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="X轴偏移" v-show="showOffset">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.xoffset"
              :class="[ns.e('opacity_slider')]"
              :min="-100"
              :max="100"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.xoffset"
              :min="-100"
              :max="100"
              :step="1"
              :controls="false"
              addon-after="像素"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="Y轴偏移" v-show="showOffset">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.yoffset"
              :class="[ns.e('opacity_slider')]"
              :min="-100"
              :max="100"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.yoffset"
              :min="-100"
              :max="100"
              :step="1"
              :controls="false"
              addon-after="像素"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="旋转角度" v-show="showAngle">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.angle"
              :class="[ns.e('opacity_slider')]"
              :min="0"
              :max="100"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.angle"
              :min="0"
              :max="260"
              :step="1"
              :controls="false"
              addon-after="度"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { simpleMarkerSymbolProps, simpleMarkerSymbolEmits } from './types'
import { useSimpleMarkerSymbol } from './use-simple-marker-symbol'

defineOptions({
  name: 'MapgisSimpleMarkerSymbol'
})

const props = defineProps(simpleMarkerSymbolProps)
const emit = defineEmits(simpleMarkerSymbolEmits)

const ns = useNamespace('layer-style')

const {
  symbol,
  symbolStyleName,
  usedColors,
  usedLineColors,
  showStyle,
  stylePictureUrl,
  showTitle,
  showOffset,
  showAngle,
  showStylePanel,
  changeSymbol,
  clearColor,
  clearOutlineColor,
  changeColor,
  changeOutlineColor,
  useHistoryColor,
  useOutlineHistoryColor,
  closePanel,
  closedSymbolStyle,
  _styleChanged
} = useSimpleMarkerSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
