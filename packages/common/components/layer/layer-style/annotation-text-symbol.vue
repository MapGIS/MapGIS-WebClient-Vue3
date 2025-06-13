<template>
  <div :class="[ns.b()]">
    <div :class="[ns.e('title')]" v-show="showTitle">
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('style_icon')]" @click="closePanel" />
      符号设置
    </div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="文本内容">
        <a-row>
          <a-input v-model:value="symbol.text" size="small" @change="changeSymbol" />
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
              @change="changeColor('usedColors', symbol.color)"
            />
            <div :class="[ns.e('color_used')]">
              <div
                @click="useColor(usedColors[2], 'color')"
                :style="{ backgroundColor: usedColors[2] }"
                :class="[ns.e('color_used_item')]"
              ></div>
              <div
                @click="useColor(usedColors[1], 'color')"
                :style="{ backgroundColor: usedColors[1], marginLeft: '26px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
              <div
                @click="useColor(usedColors[0], 'color')"
                :style="{ backgroundColor: usedColors[0], marginLeft: '52px' }"
                :class="[ns.e('color_used_item')]"
              ></div>
            </div>
            <mapgis-ui-iconfont
              @click="clearHistoryColor('usedColors', 'color')"
              type="mapgis-shanchu1"
              :class="[ns.e('icon')]"
            />
          </div>
        </a-row>
      </a-form-item>
      <a-form-item label="行高">
        <a-row>
          <a-input-number
            v-model:value="symbol.lineHeight"
            :min="1"
            :max="10"
            :step="0.1"
            addon-after="倍"
            size="small"
            @change="changeSymbol"
          />
        </a-row>
      </a-form-item>
      <a-form-item label="最大行数">
        <a-row>
          <a-input-number
            v-model:value="symbol.lineMaxNum"
            :min="1"
            :step="1"
            addon-after="行"
            size="small"
            @change="changeSymbol"
          />
        </a-row>
      </a-form-item>
      <a-form-item label="文本间距">
        <a-row>
          <a-input-number v-model:value="symbol.letterSpacing" addon-after="像素" size="small" @change="changeSymbol" />
        </a-row>
      </a-form-item>
      <a-form-item label="文本长度">
        <a-row>
          <a-input-number
            v-model:value="symbol.lineWidth"
            :min="1"
            :step="1"
            addon-after="像素"
            size="small"
            @change="changeSymbol"
          />
        </a-row>
      </a-form-item>
      <a-form-item label="文本换行">
        <a-row>
          <a-switch :class="ns.e('switch')" v-model:checked="symbol.textWraps" size="small" @change="changeSymbol" />
        </a-row>
      </a-form-item>
      <a-form-item label="文本旋转">
        <a-row>
          <a-switch :class="ns.e('switch')" v-model:checked="symbol.rotated" size="small" @change="changeSymbol" />
        </a-row>
      </a-form-item>
      <a-form-item label="旋转角度" v-show="symbol.rotated">
        <a-row>
          <a-col :span="12">
            <a-slider
              v-model:value="symbol.angle"
              :class="[ns.e('opacity_slider')]"
              :min="0"
              :max="360"
              :step="1"
              @change="changeSymbol"
            />
          </a-col>
          <a-col :span="12" :class="[ns.e('opacity_number')]">
            <a-input-number
              v-model:value="symbol.angle"
              :min="0"
              :max="360"
              :controls="false"
              addon-after="度"
              size="small"
              @change="changeSymbol"
            />
          </a-col>
        </a-row>
      </a-form-item>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="字体设置">
          <a-form-item label="字体">
            <a-row>
              <a-input v-model:value="symbol.font.family" size="small" @change="changeSymbol" />
            </a-row>
          </a-form-item>
          <a-form-item label="字体大小">
            <a-row>
              <a-input-number
                v-model:value="symbol.font.size"
                :min="1"
                :step="1"
                addon-after="像素"
                size="small"
                @change="changeSymbol"
              />
            </a-row>
          </a-form-item>
          <a-form-item label="字体样式">
            <a-row>
              <a-col :span="24">
                <a-select @change="changeSymbol" v-model:value="symbol.font.style" :class="[ns.e('choose_line_style')]">
                  <a-select-option value="normal"> 正常 </a-select-option>
                  <a-select-option value="italic"> Italic斜体 </a-select-option>
                  <a-select-option value="oblique"> Oblique斜体 </a-select-option>
                </a-select>
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="字体粗细">
            <a-row>
              <a-col :span="24">
                <a-select
                  @change="changeSymbol"
                  v-model:value="symbol.font.weight"
                  :class="[ns.e('choose_line_style')]"
                >
                  <a-select-option value="normal"> 正常 </a-select-option>
                  <a-select-option value="bold"> 粗 </a-select-option>
                  <a-select-option value="bolder"> 较粗 </a-select-option>
                  <a-select-option value="lighter"> 较细 </a-select-option>
                </a-select>
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="装饰元素">
            <a-row>
              <a-col :span="24">
                <a-select
                  @change="changeSymbol"
                  v-model:value="symbol.font.decoration"
                  :class="[ns.e('choose_line_style')]"
                >
                  <a-select-option value="none"> 无装饰元素 </a-select-option>
                  <a-select-option value="underline"> 显示下划线 </a-select-option>
                  <a-select-option value="line-through"> 显示删除线 </a-select-option>
                </a-select>
              </a-col>
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="背景设置">
          <a-form-item label="背景颜色">
            <a-row>
              <div :class="[ns.e('choose_symbol')]">
                <mapgis-ui-color-picker
                  v-model:color="symbol.backgroundColor"
                  :class="[ns.e('color_picker')]"
                  :disableAlpha="false"
                  :showColorText="false"
                  @change="changeColor('usedBackgroundColors', symbol.backgroundColor)"
                />
                <div :class="[ns.e('color_used')]">
                  <div
                    @click="useColor(usedBackgroundColors[2], 'backgroundColor')"
                    :style="{ backgroundColor: usedBackgroundColors[2] }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedBackgroundColors[1], 'backgroundColor')"
                    :style="{ backgroundColor: usedBackgroundColors[1], marginLeft: '26px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedBackgroundColors[0], 'backgroundColor')"
                    :style="{ backgroundColor: usedBackgroundColors[0], marginLeft: '52px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                </div>
                <mapgis-ui-iconfont
                  @click="clearHistoryColor('usedBackgroundColors', 'backgroundColor')"
                  type="mapgis-shanchu1"
                  :class="[ns.e('icon')]"
                />
              </div>
            </a-row>
          </a-form-item>
          <a-form-item label="背景内边距">
            <a-row>
              <a-col :span="10">
                <a-input-number
                  v-model:value="symbol.backgroundPadding[0]"
                  :min="1"
                  :max="10"
                  :step="0.1"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
              <a-col :span="4" style="text-align: center">-</a-col>
              <a-col :span="10">
                <a-input-number
                  v-model:value="symbol.backgroundPadding[1]"
                  :min="1"
                  :max="10"
                  :step="0.1"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="背景图片">
            <a-row>
              <a-input v-model:value="symbol.backgroundImage" size="small" @change="changeSymbol" />
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="外边框设置">
          <a-form-item label="外边框颜色">
            <div :class="[ns.e('choose_symbol')]">
              <mapgis-ui-color-picker
                v-model:color="symbol.borderLineColor"
                :class="[ns.e('color_picker')]"
                :disableAlpha="false"
                :showColorText="false"
                @change="changeColor('usedBorderLineColors', symbol.borderLineColor)"
              />
              <div :class="[ns.e('color_used')]">
                <div
                  @click="useColor(usedBorderLineColors[2], 'borderLineColor')"
                  :style="{ backgroundColor: usedBorderLineColors[2] }"
                  :class="[ns.e('color_used_item')]"
                ></div>
                <div
                  @click="useColor(usedBorderLineColors[1], 'borderLineColor')"
                  :style="{ backgroundColor: usedBorderLineColors[1], marginLeft: '26px' }"
                  :class="[ns.e('color_used_item')]"
                ></div>
                <div
                  @click="useColor(usedBorderLineColors[0], 'borderLineColor')"
                  :style="{ backgroundColor: usedBorderLineColors[0], marginLeft: '52px' }"
                  :class="[ns.e('color_used_item')]"
                ></div>
              </div>
              <mapgis-ui-iconfont
                @click="clearHistoryColor('usedBorderLineColors', 'borderLineColor')"
                type="mapgis-shanchu1"
                :class="[ns.e('icon')]"
              />
            </div>
          </a-form-item>
          <a-form-item label="外边框宽度">
            <a-row>
              <a-input-number
                v-model:value="symbol.borderLineSize"
                :min="1"
                :step="1"
                addon-after="像素"
                size="small"
                @change="changeSymbol"
              />
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="偏移设置">
          <a-form-item label="X轴偏移">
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
                  :controls="false"
                  addon-after="像素"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="Y轴偏移">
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
                  :controls="false"
                  addon-after="像素"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="对齐设置">
          <a-form-item label="水平方向">
            <a-row>
              <a-col :span="24">
                <a-select
                  @change="changeSymbol"
                  v-model:value="symbol.horizontalAlignment"
                  :class="[ns.e('choose_line_style')]"
                >
                  <a-select-option value="left"> 左边缘对齐 </a-select-option>
                  <a-select-option value="center"> 水平居中 </a-select-option>
                  <a-select-option value="right"> 右边缘对齐 </a-select-option>
                </a-select>
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="竖直方向">
            <a-row>
              <a-col :span="24">
                <a-select
                  @change="changeSymbol"
                  v-model:value="symbol.verticalAlignment"
                  :class="[ns.e('choose_line_style')]"
                >
                  <a-select-option value="baseline"> 基线对齐 </a-select-option>
                  <a-select-option value="top"> 顶部对齐 </a-select-option>
                  <a-select-option value="middle"> 中部对齐 </a-select-option>
                  <a-select-option value="bottom"> 底部对齐 </a-select-option>
                </a-select>
              </a-col>
            </a-row>
          </a-form-item></a-collapse-panel
        ></a-collapse
      >
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="光晕设置">
          <a-form-item label="光晕颜色">
            <a-row>
              <div :class="[ns.e('choose_symbol')]">
                <mapgis-ui-color-picker
                  v-model:color="symbol.haloColor"
                  :class="[ns.e('color_picker')]"
                  :disableAlpha="true"
                  :showColorText="false"
                  @change="changeColor('usedHaloColors', symbol.haloColor)"
                />
                <div :class="[ns.e('color_used')]">
                  <div
                    @click="useColor(usedHaloColors[2], 'haloColor')"
                    :style="{ backgroundColor: usedHaloColors[2] }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedHaloColors[1], 'haloColor')"
                    :style="{ backgroundColor: usedHaloColors[1], marginLeft: '26px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedHaloColors[0], 'haloColor')"
                    :style="{ backgroundColor: usedHaloColors[0], marginLeft: '52px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                </div>
                <mapgis-ui-iconfont
                  @click="clearHistoryColor('usedHaloColors', 'haloColor')"
                  type="mapgis-shanchu1"
                  :class="[ns.e('icon')]"
                />
              </div>
            </a-row>
          </a-form-item>
          <a-form-item label="光晕大小">
            <a-row>
              <a-input-number
                v-model:value="symbol.haloSize"
                :min="0"
                :step="1"
                addon-after="像素"
                size="small"
                @change="changeSymbol"
              />
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
      <a-collapse expandIconPosition="end">
        <a-collapse-panel header="阴影设置">
          <a-form-item label="X轴偏移">
            <a-row>
              <a-col :span="12">
                <a-slider
                  v-model:value="symbol.textShadowOffsetX"
                  :class="[ns.e('opacity_slider')]"
                  :min="-100"
                  :max="100"
                  :step="1"
                  @change="changeSymbol"
                />
              </a-col>
              <a-col :span="12" :class="[ns.e('opacity_number')]">
                <a-input-number
                  v-model:value="symbol.textShadowOffsetX"
                  :min="-100"
                  :max="100"
                  :controls="false"
                  addon-after="像素"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="Y轴偏移">
            <a-row>
              <a-col :span="12">
                <a-slider
                  v-model:value="symbol.textShadowOffsetY"
                  :class="[ns.e('opacity_slider')]"
                  :min="-100"
                  :max="100"
                  :step="1"
                  @change="changeSymbol"
                />
              </a-col>
              <a-col :span="12" :class="[ns.e('opacity_number')]">
                <a-input-number
                  v-model:value="symbol.textShadowOffsetY"
                  :min="-100"
                  :max="100"
                  :controls="false"
                  addon-after="像素"
                  size="small"
                  @change="changeSymbol"
                />
              </a-col>
            </a-row>
          </a-form-item>
          <a-form-item label="阴影模糊度">
            <a-row>
              <a-input-number
                v-model:value="symbol.textShadowBlur"
                :min="0"
                :step="0.01"
                size="small"
                @change="changeSymbol"
              />
            </a-row>
          </a-form-item>
          <a-form-item label="阴影颜色">
            <a-row>
              <div :class="[ns.e('choose_symbol')]">
                <mapgis-ui-color-picker
                  v-model:color="symbol.textShadowColor"
                  :class="[ns.e('color_picker')]"
                  :disableAlpha="false"
                  :showColorText="false"
                  @change="changeColor('usedTextShadowColors', symbol.textShadowColor)"
                />
                <div :class="[ns.e('color_used')]">
                  <div
                    @click="useColor(usedTextShadowColors[2], 'textShadowColor')"
                    :style="{ backgroundColor: usedTextShadowColors[2] }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedTextShadowColors[1], 'textShadowColor')"
                    :style="{ backgroundColor: usedTextShadowColors[1], marginLeft: '26px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                  <div
                    @click="useColor(usedTextShadowColors[0], 'textShadowColor')"
                    :style="{ backgroundColor: usedTextShadowColors[0], marginLeft: '52px' }"
                    :class="[ns.e('color_used_item')]"
                  ></div>
                </div>
                <mapgis-ui-iconfont
                  @click="clearHistoryColor('usedTextShadowColors', 'textShadowColor')"
                  type="mapgis-shanchu1"
                  :class="[ns.e('icon')]"
                />
              </div>
            </a-row>
          </a-form-item>
        </a-collapse-panel>
      </a-collapse>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { annotationTextSymbolProps, annotationTextSymbolEmits } from './types'
import { useAnnotationTextSymbol } from './use-annotation-text-symbol'

defineOptions({
  name: 'MapgisAnnotationTextSymbol'
})

const props = defineProps(annotationTextSymbolProps)
const emit = defineEmits(annotationTextSymbolEmits)

const ns = useNamespace('layer-style')

const {
  symbol,
  usedColors,
  usedBackgroundColors,
  usedBorderLineColors,
  usedHaloColors,
  usedTextShadowColors,
  showTitle,
  closePanel,
  useColor,
  changeSymbol,
  changeColor,
  clearHistoryColor
} = useAnnotationTextSymbol(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
