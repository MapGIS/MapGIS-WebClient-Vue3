<template>
  <div :class="[ns.b()]">
    <component
      v-if="isMarkerSymbol"
      :is="wrapperComponent"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="typeSwitchEnabled" label="符号类型">
        <a-select :value="symbol.type" @change="updateSymbolType">
          <a-select-option v-for="type in markerTypes" :value="type.value" :key="type.value">
            {{ type.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="isSimpleMarkerSymbol && isStyleConfigurable" label="样式">
        <a-select
          v-model:value="symbol.style"
          @change="updateSymbol"
          :class="ns.e('style')"
          :popupClassName="ns.e('popup')"
        >
          <a-select-option
            v-for="style in showMarkerStyles"
            :value="style.value"
            :key="style.value"
            :title="style.label"
          >
            <SymbolSvgRenderer :symbol="{ ...symbol, style: style.value, size: 20 }"></SymbolSvgRenderer>
          </a-select-option>
        </a-select>
      </a-form-item>
      <slot v-if="isSimpleMarkerSymbol" name="color">
        <a-form-item label="点颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
      </slot>
      <slot v-if="isSimpleMarkerSymbol" name="size">
        <a-form-item label="点大小">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 200]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            :step="1"
            v-model:value="symbol.size"
            addon-after="像素"
            @change="updateSymbol"
          />
        </a-form-item>
      </slot>
      <mapgis-ui-switch-panel
        v-if="isSimpleMarkerSymbol"
        v-model:checked="outline"
        label="显示轮廓"
        size="small"
        layout="horizontal"
        :disabled="disabledShowOutlineSwitch"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
      >
        <a-form-item v-if="outline" label="轮廓颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.outline.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item v-if="outline" label="轮廓宽度">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 100]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            :step="1"
            v-model:value="symbol.outline.width"
            addon-after="像素"
            @change="updateSymbol"
          />
        </a-form-item>
      </mapgis-ui-switch-panel>
      <a-form-item v-if="isPictureMarkerSymbol" label="图片路径">
        <a-input v-model:value.trim="symbol.url" placeholder="请输入网络图片地址..." @change="updateSymbol" />
      </a-form-item>
      <slot v-if="isPictureMarkerSymbol" name="size">
        <a-form-item v-if="isPictureMarkerSymbol && !isPictureSizeConfigurable" label="图片宽度">
          <a-input-number v-model:value="symbol.width" :min="0" :step="1" addon-after="像素" @change="updateSymbol" />
        </a-form-item>
        <a-form-item v-if="isPictureMarkerSymbol && !isPictureSizeConfigurable" label="图片高度">
          <a-input-number v-model:value="symbol.height" :min="0" :step="1" addon-after="像素" @change="updateSymbol" />
        </a-form-item>
        <a-form-item v-if="isPictureMarkerSymbol && isPictureSizeConfigurable" label="图片大小">
          <a-input-number v-model:value="symbol.height" :min="0" :step="1" addon-after="像素" @change="updateSymbol" />
        </a-form-item>
      </slot>
      <a-form-item v-if="isOffsetConfigurable" label="X轴偏移">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[-100, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="symbol.xoffset"
          addon-after="像素"
          @change="updateSymbol"
        />
      </a-form-item>
      <a-form-item v-if="isOffsetConfigurable" label="Y轴偏移">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[-100, 100]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="symbol.yoffset"
          addon-after="像素"
          @change="updateSymbol"
        />
      </a-form-item>
      <a-form-item v-if="isAngleConfigurable" label="旋转角度">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 360]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="1"
          v-model:value="symbol.angle"
          addon-after="度"
          @change="updateSymbol"
        />
      </a-form-item>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleMarkerProps, symbolStyleMarkerEmits } from './types'
import { useSymbolStyleMarker } from './use-symbol-style-marker'
import SymbolSvgRenderer from './symbol-svg/symbol-svg-renderer.vue'

defineOptions({
  name: 'MapgisSymbolStyleMarker'
})

const props = defineProps(symbolStyleMarkerProps)
const emit = defineEmits(symbolStyleMarkerEmits)

const ns = useNamespace('symbol-style-marker')

const {
  outline,
  symbol,
  wrapperComponent,
  markerTypes,
  isMarkerSymbol,
  isSimpleMarkerSymbol,
  isPictureMarkerSymbol,
  isOffsetConfigurable,
  isAngleConfigurable,
  isStyleConfigurable,
  isPictureSizeConfigurable,
  showMarkerStyles,
  disabledShowOutlineSwitch,
  updateSymbol,
  updateSymbolType
} = useSymbolStyleMarker(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/symbol-type-select.less';
</style>
