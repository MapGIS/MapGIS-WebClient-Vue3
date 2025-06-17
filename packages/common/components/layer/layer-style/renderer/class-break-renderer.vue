<template>
  <div>
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <div>
        <!-- 符号组件更新后此代码删除 -->
        <a-form-item label="默认符号">
          <a-row :class="[ns.e('renderer_select')]">
            <a-col :span="24">
              <a-select size="small" :value="renderer.defaultSymbol.type" @change="_changeDefaultSymbolType($event)">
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
            <mapgis-symbol-style :symbol="renderer.defaultSymbol" @change="_defaultSymbolChanged" />
          </a-collapse-panel>
        </a-collapse>
        <a-collapse expandIconPosition="end">
          <a-collapse-panel header="分段设置">
            <a-form-item label="分段模式">
              <a-row>
                <a-col :span="24">
                  <a-select size="small" v-model:value="classBreakMode" @change="_changeClassBreakMode">
                    <a-select-option :value="ClassBreakMode.descending">
                      <div style="font-size: 12px">高到低</div>
                      <div style="font-size: 10px">由高至低修改要素符号</div>
                    </a-select-option>
                    <a-select-option :value="ClassBreakMode.ascending">
                      <div style="font-size: 12px">低到高</div>
                      <div style="font-size: 10px">由低至高修改要素符号</div>
                    </a-select-option>
                    <a-select-option :value="ClassBreakMode.custom">
                      <div style="font-size: 12px">手动间隔</div>
                      <div style="font-size: 10px">创建自定义范围</div>
                    </a-select-option>
                  </a-select>
                </a-col>
              </a-row>
            </a-form-item>
            <a-form-item label="分段数">
              <a-row>
                <a-col :span="24">
                  <a-input-number
                    size="small"
                    v-model:value="classBreakLength"
                    :step="1"
                    :min="1"
                    @change="_changeClassBreakMode"
                  />
                </a-col>
              </a-row>
            </a-form-item>
            <a-form-item label="分段间隔数" v-show="classBreakMode !== ClassBreakMode.custom">
              <a-row>
                <a-col :span="24">
                  <a-select size="small" v-model:value="classBreakStep" @change="_changeClassBreakMode">
                    <a-select-option :value="10"> 10 </a-select-option>
                    <a-select-option :value="100"> 100 </a-select-option>
                    <a-select-option :value="1000"> 1000 </a-select-option>
                    <a-select-option :value="10000"> 10000 </a-select-option>
                    <a-select-option :value="100000"> 100000 </a-select-option>
                    <a-select-option :value="1000000"> 1000000 </a-select-option>
                  </a-select>
                </a-col>
              </a-row>
            </a-form-item>
          </a-collapse-panel>
        </a-collapse>
        <a-form-item label="分段样式">
          <a-row>
            <a-col :span="24">
              <mapgis-ui-iconfont
                v-show="!isEditClassBreakSymbol"
                :class="[ns.e('classbreak_info_icon')]"
                title="编辑分段信息"
                type="mapgis-edit-square"
                @click="isEditClassBreakSymbol = true"
              />
              <mapgis-ui-iconfont
                v-show="isEditClassBreakSymbol"
                :class="[ns.e('classbreak_info_icon')]"
                title="新增分段"
                type="mapgis-tianjia"
                @click="_addInfo"
              />
              <mapgis-ui-iconfont
                v-show="isEditClassBreakSymbol"
                :class="[ns.e('classbreak_info_icon')]"
                title="完成编辑"
                type="mapgis-check"
                @click="isEditClassBreakSymbol = false"
              />
            </a-col>
          </a-row>
        </a-form-item>
        <template v-for="classBreakInfo in renderer.classBreakInfos" :key="classBreakInfo.minValue">
          <a-row :class="[ns.e('classbreak_info_row')]">
            <a-col :span="2">
              <div
                :class="[ns.e('classbreak_info_circle')]"
                :style="{
                  backgroundColor: _toCssRGBAString(classBreakInfo.symbol.color),
                  backgroundImage: 'url(' + classBreakInfo.symbol.url + ')'
                }"
                @click="_editSymbol(classBreakInfo)"
              ></div>
            </a-col>
            <a-col v-if="!classBreakInfo.isEdit || !isEditClassBreakSymbol" :span="18">
              {{ classBreakInfo.minValue }} - {{ classBreakInfo.maxValue }}
            </a-col>
            <a-col v-if="classBreakInfo.isEdit && isEditClassBreakSymbol" :span="8">
              <a-input-number size="small" v-model:value="classBreakInfo.minValue" />
            </a-col>
            <a-col v-if="classBreakInfo.isEdit && isEditClassBreakSymbol" :span="2" style="text-align: center">
              -
            </a-col>
            <a-col v-if="classBreakInfo.isEdit && isEditClassBreakSymbol" :span="8">
              <a-input-number size="small" v-model:value="classBreakInfo.maxValue" />
            </a-col>
            <a-col :span="2" v-if="isEditClassBreakSymbol && !classBreakInfo.isEdit" style="text-align: center">
              <mapgis-ui-iconfont
                :class="[ns.e('classbreak_info_icon')]"
                title="编辑分段信息"
                type="mapgis-edit-square"
                @click="classBreakInfo.isEdit = true"
              />
            </a-col>
            <a-col v-if="isEditClassBreakSymbol && classBreakInfo.isEdit" :span="2" style="text-align: center">
              <mapgis-ui-iconfont
                :class="[ns.e('classbreak_info_icon')]"
                title="完成编辑"
                type="mapgis-check"
                @click="_editInfo(classBreakInfo)"
              />
            </a-col>
            <a-col v-if="isEditClassBreakSymbol" :span="2" style="text-align: center">
              <mapgis-ui-iconfont
                :class="[ns.e('classbreak_info_icon')]"
                title="删除分段信息"
                type="mapgis-shanchu_dianji"
                @click="_deleteInfo(classBreakInfo)"
              />
            </a-col>
          </a-row>
          <!-- 符号组件更新后此代码删除 -->
          <a-form-item label="符号类型" v-if="classBreakInfo.isEditSymbol">
            <a-row :class="[ns.e('renderer_select')]">
              <a-col :span="24">
                <a-select
                  size="small"
                  :value="classBreakInfo.symbol.type"
                  @change="_changeSymbolType($event, classBreakInfo)"
                >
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
          <mapgis-symbol-style
            v-if="classBreakInfo.isEditSymbol"
            :symbol="classBreakInfo.symbol"
            @change="_symbolChanged($event, classBreakInfo)"
          />
        </template>
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { classBreakRendererProps, classBreakRendererEmits } from '../types'
import { useClassBreakRenderer } from './use-class-break-renderer'

defineOptions({
  name: 'MapgisClassBreakRenderer'
})

const props = defineProps(classBreakRendererProps)
const emit = defineEmits(classBreakRendererEmits)

const ns = useNamespace('layer-style')

const {
  renderer,
  supportSymbolTypes,
  isEditClassBreakSymbol,
  ClassBreakMode,
  classBreakMode,
  classBreakLength,
  classBreakStep,
  _toCssRGBAString,
  _editSymbol,
  _defaultSymbolChanged,
  _symbolChanged,
  _changeDefaultSymbolType,
  _deleteInfo,
  _addInfo,
  _editInfo,
  _changeClassBreakMode,
  _changeSymbolType
} = useClassBreakRenderer(props, emit)
</script>

<style lang="less" scoped>
@import '../style/index.less';
</style>
