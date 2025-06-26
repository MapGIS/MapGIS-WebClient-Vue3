<template>
  <div :class="[ns.b()]">
    <!-- 关闭专题图面板按钮 -->
    <div
      :class="[ns.e('title')]"
      v-show="showPanelType !== 'chooseStyle' && showPanelType !== 'fieldPanel'"
      @click="showPanelType = 'chooseStyle'"
    >
      <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('panel_back')]" />
      返回
    </div>
    <!-- 图层列表选择组件 -->
    <a-form-item label="图层" v-if="showLayerSelect" v-show="showPanelType === 'chooseStyle'">
      <mapgis-layer-select
        ref="layerSelectRef"
        v-model:value="checkedLayerId"
        :layerTypes="layerTypes"
        :sceneSubLayerTypes="sceneSubLayerTypes"
        :multiple="false"
        treeDefaultExpandAll
      />
    </a-form-item>
    <!-- 字段表达式设置 -->
    <div v-show="showPanelType === 'valueExpression'">
      <a-row :class="ns.e('row-content')">
        <a-col :span="24">
          <b>运算符</b>
        </a-col>
      </a-row>
      <a-row :class="ns.e('row-content')">
        <a-col :span="24">
          <a-flex wrap="wrap" align="center">
            <div v-for="symbol in symbols" :key="symbol" :class="ns.e('symbol-container')">
              <a-button
                type="primary"
                :class="ns.e('symbol-button')"
                size="small"
                @click="layerJSON.renderer.valueExpression += symbol"
              >
                {{ symbol }}
              </a-button>
            </div>
          </a-flex>
        </a-col>
      </a-row>
      <a-row :class="ns.e('row-content')">
        <a-col :span="24">
          <b>查询条件</b>
        </a-col>
      </a-row>
      <a-row :class="ns.e('row-content')">
        <a-col :span="24">
          <a-flex gap="small" vertical flex="1">
            <a-flex flex="1">
              <a-textarea
                v-model:value="layerJSON.renderer.valueExpression"
                placeholder="请选择条件"
                :auto-size="{ minRows: 3, maxRows: 3 }"
              />
            </a-flex>
            <a-flex gap="small" justify="end">
              <a-button type="primary" @click="_changeValueExpression(layerJSON.renderer.valueExpression)">
                确定
              </a-button>
              <a-button type="primary" danger @click="_changeValueExpression('')"> 清除 </a-button>
            </a-flex>
          </a-flex>
        </a-col>
      </a-row>
    </div>
    <!-- 字段列表面板 -->
    <div v-show="showPanelType === 'fieldPanel'">
      <div :class="[ns.e('title')]" @click="_chooseFields">
        <mapgis-ui-iconfont type="mapgis-left" :class="[ns.e('panel_back')]" />
        返回
      </div>
      <mapgis-ui-setting-form>
        <a-row>
          <a-input :class="ns.e('search_input')" placeholder="搜索">
            <template #prefix>
              <mapgis-ui-iconfont type="mapgis-search" />
            </template>
          </a-input>
        </a-row>
        <a-row v-for="(field, index) in fieldConfigs" :key="index" :class="ns.e('field_row')">
          <a-col :span="23">
            <a-checkbox v-model:checked="field.isChecked" @change="_addField(field)">{{ field.name }}</a-checkbox>
          </a-col>
          <a-col :span="1"><mapgis-ui-iconfont type="mapgis-info-circle" :class="ns.e('field_row_info')" /></a-col>
        </a-row>
      </mapgis-ui-setting-form>
    </div>
    <!-- 字段和属性选择面板 -->
    <div v-show="showPanelType === 'chooseStyle'" :class="[ns.e('choose_field_panel')]">
      <a-row>
        <div :class="[ns.e('circle_border')]">1</div>
        <div :class="[ns.e('circle_label')]">选择属性</div>
      </a-row>
      <template v-for="field in fieldConfigs" :key="field.name">
        <a-row v-if="field.isChecked" :class="[ns.e('choose_field_row')]">
          <a-col :span="2"><mapgis-ui-iconfont type="mapgis-font-size" style="padding-top: 5px" /></a-col>
          <a-col :span="12">
            <span :class="[ns.e('choose_field')]">{{ field.name }} </span>
          </a-col>
          <a-col :span="9">
            <span :class="[ns.e('choose_field')]">{{ _getFieldTypeName(field.type) }}</span>
          </a-col>
          <a-col :span="1"
            ><mapgis-ui-iconfont
              :class="[ns.e('style_icon')]"
              type="mapgis-x"
              style="padding-top: 5px"
              @click="field.isChecked = false"
          /></a-col>
        </a-row>
      </template>
      <a-row :class="[ns.e('choose_field_button')]">
        <a-col :span="6"></a-col>
        <a-col :span="14" style="text-align: center">
          <a-button size="small" style="margin-right: 6px" @click="showPanelType = 'fieldPanel'">+ 字段</a-button>
          <a-button v-show="_showValueExpression()" size="small" @click="showPanelType = 'valueExpression'"
            >+ 表达式</a-button
          >
        </a-col>
        <a-col :span="4"></a-col>
      </a-row>
    </div>
    <!-- 选择样式面板 -->
    <div v-show="showPanelType === 'chooseStyle'" :class="[ns.e('choose_field_panel')]">
      <a-row>
        <div :class="[ns.e('circle_border')]">2</div>
        <div :class="[ns.e('circle_label')]">选取专题图</div>
        <div :class="[ns.e('circle_label_info')]">选择以上属性以获得更多选取专题图</div>
      </a-row>
      <template v-for="themeConfig in themeConfigs" :key="themeConfig.type">
        <a-row
          :class="[ns.e('layer_style_row'), themeConfig.isChoosed ? ns.e('active_style_setting') : null]"
          @click="_chooseRenderer(themeConfig.type)"
          v-show="_showRenderer(themeConfig.type)"
        >
          <div
            :class="[ns.e('layer_style_picture')]"
            :style="{ backgroundImage: 'url(' + themeConfig.backgroundImage + ')' }"
          ></div>
          <div :class="[ns.e('layer_style_title')]">
            {{ themeConfig.name }}
            <a-tooltip :title="themeConfig.tips">
              <mapgis-ui-iconfont type="mapgis-info" :class="[ns.e('layer_style_info_icon')]" />
            </a-tooltip>
          </div>
          <div :class="[ns.e('style_setting')]">样式选项</div>
        </a-row>
      </template>
    </div>
    <!-- 统一专题图面板 -->
    <mapgis-simple-renderer
      :renderer="layerJSON.renderer"
      :geometry-type="layerJSON.geometryType"
      v-if="showPanelType === RendererType.simple"
      @change="_rendererChanged"
    />
    <!-- 单值专题图面板 -->
    <mapgis-unique-value-renderer
      :renderer="layerJSON.renderer"
      :geometry-type="layerJSON.geometryType"
      v-if="showPanelType === RendererType.uniqueValue"
      @change="_rendererChanged"
    />
    <!-- 分段专题图面板 -->
    <mapgis-class-break-renderer
      :renderer="layerJSON.renderer"
      :geometry-type="layerJSON.geometryType"
      :class-break-mode="layerJSON.extendProps.classBreakMode"
      :class-break-step="layerJSON.extendProps.classBreakStep"
      :class-break-length="layerJSON.extendProps.classBreakLength"
      v-if="showPanelType === RendererType.classBreak"
      @class-break-mode-change="_classBreakModeChanged"
      @change="_rendererChanged"
    />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleProps, layerStyleEmits } from './types'
import { useLayerStyle } from './use-layer-style'
import MapgisSimpleRenderer from './renderer/simple-renderer.vue'
import MapgisUniqueValueRenderer from './renderer/unique-value-renderer.vue'
import MapgisClassBreakRenderer from './renderer/class-break-renderer.vue'

defineOptions({
  name: 'MapgisLayerStyle'
})

const props = defineProps(layerStyleProps)
const emit = defineEmits(layerStyleEmits)

const ns = useNamespace('layer-style')

const layerSelectRef = ref()

const {
  fieldConfigs,
  showPanelType,
  layerJSON,
  RendererType,
  themeConfigs,
  symbols,
  showLayerSelect,
  checkedLayerId,
  layerTypes,
  sceneSubLayerTypes,
  _getFieldTypeName,
  _rendererChanged,
  _classBreakModeChanged,
  _chooseFields,
  _addField,
  _changeValueExpression,
  _chooseRenderer,
  _showRenderer,
  _showValueExpression
} = useLayerStyle(props, emit, layerSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
