<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('title')]" v-show="showTitle">
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('style_icon')]" @click="closePanel" />
      符号设置
    </div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="图片资源">
        <a-row>
          <a-input v-model:value="symbol.url" size="small" @change="changeSymbol" />
        </a-row>
      </a-form-item>
      <a-form-item label="图片宽度" v-show="showSize">
        <a-row>
          <a-input-number
            v-model:value="symbol.width"
            :min="0"
            :step="1"
            addon-after="像素"
            size="small"
            @change="changeSymbol"
          />
        </a-row>
      </a-form-item>
      <a-form-item label="图片高度" v-show="showSize">
        <a-row>
          <a-input-number
            v-model:value="symbol.height"
            :min="0"
            :step="1"
            addon-after="像素"
            size="small"
            @change="changeSymbol"
          />
        </a-row>
      </a-form-item>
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
                :style="{ backgroundColor: usedColors[1], marginLeft: '28px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
              <div
                @click="useColor(usedColors[0])"
                :style="{ backgroundColor: usedColors[0], marginLeft: '56px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
            </div>
            <mapgis-ui-iconfont @click="clearColor" type="mapgis-shanchu1" :class="[ns.e('icon')]" />
          </div>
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
      <a-form-item label="X轴缩放">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.xscale"
              :class="[ns.e('opacity_slider')]"
              :min="0"
              :max="1"
              :step="0.01"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.xscale"
              :min="0"
              :max="1"
              :step="0.01"
              :controls="false"
              addon-after="倍"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-form-item label="Y轴缩放">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.yscale"
              :class="[ns.e('opacity_slider')]"
              :min="0"
              :max="1"
              :step="0.01"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.yscale"
              :min="0"
              :max="1"
              :step="0.01"
              :controls="false"
              addon-after="倍"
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
import { pictureFillSymbolProps, pictureFillSymbolEmits } from './types'
import { usePictureFillSymbol } from './use-picture-fill-symbol'

defineOptions({
  name: 'MapgisPictureFillSymbol'
})

const props = defineProps(pictureFillSymbolProps)
const emit = defineEmits(pictureFillSymbolEmits)

const ns = useNamespace('layer-style')

const {
  symbol,
  usedColors,
  showTitle,
  showSize,
  showOffset,
  useColor,
  changeSymbol,
  clearColor,
  changeColor,
  closePanel
} = usePictureFillSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
