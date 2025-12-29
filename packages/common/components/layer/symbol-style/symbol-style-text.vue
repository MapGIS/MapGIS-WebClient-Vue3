<template>
  <div :class="[ns.b()]">
    <component
      v-if="isTextSymbol"
      :is="wrapperComponent"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="typeSwitchEnabled && !is2DMode" label="符号类型">
        <a-select :value="symbol.type" @change="updateSymbolType">
          <a-select-option v-for="type in textTypes" :value="type.value" :key="type.value">
            {{ type.label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="showText" label="文本内容">
        <a-textarea v-model:value="symbol.text" @change="updateSymbol" :rows="2" />
      </a-form-item>
      <slot name="color">
        <a-form-item label="颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.color"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
      </slot>
      <template v-if="isMapGISTextSymbol && compactMode">
        <a-form-item label="背景颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.backgroundColor"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item label="光晕颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.haloColor"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item label="光晕大小">
          <a-input-number
            v-model:value="symbol.haloSize"
            :min="1"
            :step="1"
            addon-after="像素"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item label="字体">
          <a-select v-model:value="symbol.font.family" @change="updateSymbol">
            <a-select-option v-for="(font, index) in availableFonts" :key="index" :value="font">
              <span :style="{ fontFamily: font }">{{ font }}</span>
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="字体大小">
          <a-input-number
            v-model:value="symbol.font.size"
            :min="1"
            :step="1"
            addon-after="像素"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item label="垂直对齐">
          <a-select v-model:value="symbol.verticalAlignment" @change="updateSymbol">
            <a-select-option value="baseline"> 基线对齐 </a-select-option>
            <a-select-option value="top"> 顶部对齐 </a-select-option>
            <a-select-option value="middle"> 中部对齐 </a-select-option>
            <a-select-option value="bottom"> 底部对齐 </a-select-option>
          </a-select>
        </a-form-item>
      </template>
      <template v-else>
        <a-form-item v-if="isSimpleTextSymbol && isBackgroundColorConfigurable" label="背景颜色">
          <mapgis-ui-color-picker
            v-model:color="symbol.backgroundColor"
            :disableAlpha="false"
            :showColorText="false"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item label="行高">
          <a-input-number
            v-model:value="symbol.lineHeight"
            :min="1"
            :max="10"
            :step="0.1"
            addon-after="倍"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item v-if="isMapGISTextSymbol" label="最大行数">
          <a-input-number
            v-model:value="symbol.lineMaxNum"
            :min="1"
            :step="1"
            addon-after="行"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item v-if="isMapGISTextSymbol" label="文本间距">
          <a-input-number v-model:value="symbol.letterSpacing" addon-after="像素" @change="updateSymbol" />
        </a-form-item>
        <a-form-item label="文本长度">
          <a-input-number
            v-model:value="symbol.lineWidth"
            :min="1"
            :step="1"
            addon-after="像素"
            @change="updateSymbol"
          />
        </a-form-item>
        <a-form-item v-if="isMapGISTextSymbol" label="文本换行">
          <a-switch v-model:checked="symbol.textWraps" @change="updateSymbol" size="small" />
        </a-form-item>
        <a-form-item label="文本旋转">
          <a-switch v-model:checked="symbol.rotated" @change="updateSymbol" size="small" />
        </a-form-item>
        <a-form-item v-if="symbol.rotated" label="旋转角度">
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
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="字体设置">
            <a-form-item label="字体">
              <a-select v-model:value="symbol.font.family" @change="updateSymbol">
                <a-select-option v-for="(font, index) in availableFonts" :key="index" :value="font">
                  <span :style="{ fontFamily: font }">{{ font }}</span>
                </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="字体大小">
              <a-input-number
                v-model:value="symbol.font.size"
                :min="1"
                :step="1"
                addon-after="像素"
                @change="updateSymbol"
              />
            </a-form-item>
            <a-form-item label="字体样式">
              <a-select v-model:value="symbol.font.style" @change="updateSymbol">
                <a-select-option value="normal"> 正常 </a-select-option>
                <a-select-option value="italic"> Italic斜体 </a-select-option>
                <a-select-option value="oblique"> Oblique斜体 </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="字体粗细">
              <a-select v-model:value="symbol.font.weight" @change="updateSymbol">
                <a-select-option value="normal"> 正常 </a-select-option>
                <a-select-option value="bold"> 粗 </a-select-option>
                <a-select-option value="bolder"> 较粗 </a-select-option>
                <a-select-option value="lighter"> 较细 </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="装饰元素">
              <a-select v-model:value="symbol.font.decoration" @change="updateSymbol">
                <a-select-option value="none"> 无装饰元素 </a-select-option>
                <a-select-option value="underline"> 显示文字下划线 </a-select-option>
                <a-select-option value="line-through"> 显示文字删除线 </a-select-option>
              </a-select>
            </a-form-item>
          </a-collapse-panel>
          <a-collapse v-if="isMapGISTextSymbol" expandIconPosition="end">
            <a-collapse-panel header="背景设置">
              <a-form-item label="背景颜色">
                <mapgis-ui-color-picker
                  v-model:color="symbol.backgroundColor"
                  :disableAlpha="false"
                  :showColorText="false"
                  @change="updateSymbol"
                />
              </a-form-item>
              <a-form-item label="水平内边距">
                <mapgis-ui-input-number-panel
                  size="medium"
                  :rangeShow="false"
                  :range="[0, 100]"
                  :labelCol="{ span: 0 }"
                  :wrapperCol="{ span: 24 }"
                  :step="1"
                  v-model:value="symbol.backgroundPadding[0]"
                  addon-after="像素"
                  @change="updateSymbol"
                />
              </a-form-item>
              <a-form-item label="垂直内边距">
                <mapgis-ui-input-number-panel
                  size="medium"
                  :rangeShow="false"
                  :range="[0, 100]"
                  :labelCol="{ span: 0 }"
                  :wrapperCol="{ span: 24 }"
                  :step="1"
                  v-model:value="symbol.backgroundPadding[1]"
                  addon-after="像素"
                  @change="updateSymbol"
                />
              </a-form-item>
              <a-form-item label="背景图片">
                <a-input v-model:value="symbol.backgroundImage" @change="updateSymbol" />
              </a-form-item>
            </a-collapse-panel>
          </a-collapse>
          <a-collapse v-if="isBorderLineConfigurable" expandIconPosition="end">
            <a-collapse-panel header="外边框设置">
              <a-form-item label="外边框颜色">
                <mapgis-ui-color-picker
                  v-model:color="symbol.borderLineColor"
                  :disableAlpha="false"
                  :showColorText="false"
                  @change="updateSymbol"
                />
              </a-form-item>
              <a-form-item label="外边框宽度">
                <a-input-number
                  v-model:value="symbol.borderLineSize"
                  :min="1"
                  :step="1"
                  addon-after="像素"
                  @change="updateSymbol"
                />
              </a-form-item>
            </a-collapse-panel>
          </a-collapse>
        </a-collapse>
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="偏移设置">
            <a-form-item label="X轴偏移">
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
            <a-form-item label="Y轴偏移">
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
          </a-collapse-panel>
        </a-collapse>
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="对齐设置">
            <a-form-item label="水平方向">
              <a-select v-model:value="symbol.horizontalAlignment" @change="updateSymbol">
                <a-select-option value="left"> 左边缘对齐 </a-select-option>
                <a-select-option value="center"> 水平居中 </a-select-option>
                <a-select-option value="right"> 右边缘对齐 </a-select-option>
              </a-select>
            </a-form-item>
            <a-form-item label="竖直方向">
              <a-select v-model:value="symbol.verticalAlignment" @change="updateSymbol">
                <a-select-option value="baseline"> 基线对齐 </a-select-option>
                <a-select-option value="top"> 顶部对齐 </a-select-option>
                <a-select-option value="middle"> 中部对齐 </a-select-option>
                <a-select-option value="bottom"> 底部对齐 </a-select-option>
              </a-select>
            </a-form-item>
          </a-collapse-panel>
        </a-collapse>
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="光晕设置">
            <a-form-item label="光晕颜色">
              <mapgis-ui-color-picker
                v-model:color="symbol.haloColor"
                :disableAlpha="false"
                :showColorText="false"
                @change="updateSymbol"
              />
            </a-form-item>
            <a-form-item label="光晕大小">
              <a-input-number
                v-model:value="symbol.haloSize"
                :min="1"
                :step="1"
                addon-after="像素"
                @change="updateSymbol"
              />
            </a-form-item>
          </a-collapse-panel>
        </a-collapse>
        <a-collapse v-if="isMapGISTextSymbol" expandIconPosition="end">
          <a-collapse-panel header="阴影设置">
            <a-form-item label="X轴偏移">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-100, 100]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                :step="1"
                v-model:value="symbol.textShadowOffsetX"
                addon-after="像素"
                @change="updateSymbol"
              />
            </a-form-item>
            <a-form-item label="Y轴偏移">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-100, 100]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                :step="1"
                v-model:value="symbol.textShadowOffsetY"
                addon-after="像素"
                @change="updateSymbol"
              />
            </a-form-item>
            <a-form-item label="阴影模糊度">
              <a-input-number v-model:value="symbol.textShadowBlur" :min="0" :step="0.01" @change="updateSymbol" />
            </a-form-item>
            <a-form-item label="阴影颜色">
              <mapgis-ui-color-picker
                v-model:color="symbol.textShadowColor"
                :disableAlpha="false"
                :showColorText="false"
                @change="updateSymbol"
              />
            </a-form-item>
          </a-collapse-panel>
        </a-collapse>
      </template>
    </component>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { symbolStyleTextProps, symbolStyleTextEmits } from './types'
import { useSymbolStyleText } from './use-symbol-style-text'

defineOptions({
  name: 'MapgisSymbolStyleText'
})

const props = defineProps(symbolStyleTextProps)
const emit = defineEmits(symbolStyleTextEmits)

const ns = useNamespace('symbol-style-text')

const {
  symbol,
  is2DMode,
  wrapperComponent,
  textTypes,
  isTextSymbol,
  isSimpleTextSymbol,
  isMapGISTextSymbol,
  isBackgroundColorConfigurable,
  isBorderLineConfigurable,
  availableFonts,
  updateSymbol,
  updateSymbolType
} = useSymbolStyleText(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
