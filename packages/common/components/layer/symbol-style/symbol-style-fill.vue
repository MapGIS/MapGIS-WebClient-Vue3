<template>
  <div :class="[ns.b()]">
    <component
      v-if="isFillSymbol"
      :is="wrapperComponent"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="typeSwitchEnabled" label="符号类型">
        <a-select :value="symbol.type" @change="updateSymbolType">
          <a-select-option v-for="type in fillTypes" :value="type.value" :key="type.value">
            {{ type.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="isSimpleFillSymbol" label="样式">
        <a-select
          v-model:value="symbol.style"
          @change="updateSymbol"
          :class="ns.e('style')"
          :popupClassName="ns.e('popup')"
        >
          <a-select-option v-for="style in fillStyles" :value="style.value" :key="style.value" :title="style.label">
            <SymbolSvgRenderer :symbol="{ ...symbol, style: style.value }" :width="80" :height="20">
            </SymbolSvgRenderer>
          </a-select-option>
        </a-select>
      </a-form-item>
      <slot name="color">
        <a-form-item v-if="isSimpleFillSymbol" label="填充颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
      </slot>
      <a-form-item v-if="isPictureFillSymbol" label="图片路径">
        <a-input v-model:value.trim="symbol.url" placeholder="请输入网络图片地址..." @change="updateSymbol" />
      </a-form-item>
      <a-form-item v-if="isPictureFillSymbol && isSizeConfigurable" label="图片宽度">
        <a-input-number v-model:value="symbol.width" :min="0" :step="1" addon-after="像素" @change="updateSymbol" />
      </a-form-item>
      <a-form-item v-if="isPictureFillSymbol && isSizeConfigurable" label="图片高度">
        <a-input-number v-model:value="symbol.height" :min="0" :step="1" addon-after="像素" @change="updateSymbol" />
      </a-form-item>
      <a-form-item v-if="isPictureFillSymbol && isOffsetConfigurable" label="X轴偏移">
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
      <a-form-item v-if="isPictureFillSymbol && isOffsetConfigurable" label="Y轴偏移">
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
      <a-form-item v-if="isPictureFillSymbol && iSScaleConfigurable" label="X轴缩放">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 1]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="0.01"
          v-model:value="symbol.xscale"
          addon-after="倍"
          @change="updateSymbol"
        />
      </a-form-item>
      <a-form-item v-if="isPictureFillSymbol && iSScaleConfigurable" label="Y轴缩放">
        <mapgis-ui-input-number-panel
          size="medium"
          :rangeShow="false"
          :range="[0, 1]"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          :step="0.01"
          v-model:value="symbol.yscale"
          addon-after="倍"
          @change="updateSymbol"
        />
      </a-form-item>
      <mapgis-ui-switch-panel
        v-model:checked="outline"
        label="显示轮廓"
        size="small"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
      >
        <a-form-item v-if="outline && isOutlineStyleConfigurable" label="轮廓样式">
          <a-select
            v-model:value="symbol.outline.style"
            @change="updateSymbol"
            :class="ns.e('style')"
            :popupClassName="ns.e('popup')"
          >
            <a-select-option v-for="style in lineStyles" :value="style.value" :key="style.value" :title="style.label">
              <SymbolSvgRenderer :symbol="{ ...symbol.outline, style: style.value }" :height="20"> </SymbolSvgRenderer>
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="outline" label="轮廓颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.outline.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item v-if="outline && isOutlineWidthConfigurable" label="轮廓宽度">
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
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleFillProps, symbolStyleFillEmits } from './types'
import { useSymbolStyleFill } from './use-symbol-style-fill'
import SymbolSvgRenderer from './symbol-svg/symbol-svg-renderer.vue'

defineOptions({
  name: 'MapgisSymbolStyleFill'
})

const props = defineProps(symbolStyleFillProps)
const emit = defineEmits(symbolStyleFillEmits)

const ns = useNamespace('symbol-style-fill')

const {
  fillStyles,
  lineStyles,
  outline,
  symbol,
  wrapperComponent,
  fillTypes,
  isFillSymbol,
  isSimpleFillSymbol,
  isPictureFillSymbol,
  isOffsetConfigurable,
  isSizeConfigurable,
  isOutlineStyleConfigurable,
  isOutlineWidthConfigurable,
  iSScaleConfigurable,
  updateSymbol,
  updateSymbolType
} = useSymbolStyleFill(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>

<style lang="less">
@import './style/symbol-type-select.less';
</style>
