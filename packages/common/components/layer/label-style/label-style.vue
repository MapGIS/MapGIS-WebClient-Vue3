<template>
  <div :class="[ns.b()]">
    <component :is="wrapperComponent" layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="图层" v-else-if="showLayerName">
        <div v-if="styleLayerTitlePair" :title="styleLayerTitlePair.tip" :class="ns.e('layer-name')">
          {{ styleLayerTitlePair.title }}
        </div>
      </a-form-item>
      <template v-if="labelingInfo">
        <a-form-item label="动态注记" v-if="isVisibleConfigurable">
          <a-switch v-model:checked="labelsVisible" size="small" @change="handleVisibleChange"> </a-switch>
        </a-form-item>
        <a-form-item label="显示字段" v-if="isFieldConfigurable">
          <a-select v-model:value="labelField" @change="handleFieldChange">
            <a-select-option v-for="field in fields" :key="field.name">
              <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
            </a-select-option>
          </a-select>
        </a-form-item>
        <mapgis-symbol-style-text
          :symbol="labelingInfo.symbol"
          :typeSwitchEnabled="false"
          :showText="false"
          :compactMode="true"
          @change="handleSymbolChange"
        >
        </mapgis-symbol-style-text>
        <!-- 布局位置 -->
        <a-form-item label="布局位置" v-if="islabelPlacementConfigurable">
          <a-select v-model:value="labelingInfo.labelPlacement" @change="updateLayerLabelingInfo">
            <a-select-option
              v-for="labelPlacement in labelPlacements"
              :key="labelPlacement.value"
              :value="labelPlacement.value"
            >
              {{ labelPlacement.key }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <template v-if="isPointGeometryType"> </template>
        <template v-if="isLineGeometryType">
          <a-form-item label="分布方式">
            <a-select v-model:value="labelingInfo.lineLabelSpread" @change="updateLayerLabelingInfo">
              <a-select-option value="auto-spread">字母集中，汉字分散</a-select-option>
              <a-select-option value="centralization-spread">字母和汉字集中</a-select-option>
              <a-select-option value="decentralize-spread">字母和汉字分散</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="注记重复">
            <a-switch v-model:checked="labelingInfo.repeatLabel" size="small" @change="updateLayerLabelingInfo" />
          </a-form-item>
          <a-form-item v-show="labelingInfo.repeatLabel" label="重复步长">
            <a-input-number
              v-model:value="labelingInfo.repeatLabelDistance"
              @change="updateLayerLabelingInfo"
              addon-after="米"
            />
          </a-form-item>
        </template>
        <template v-if="isPolygonGeometryType"> </template>
      </template>
    </component>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { labelStyleProps, labelStyleEmits } from './types'
import { useLabelStyle } from './use-label-style'

defineOptions({
  name: 'MapgisLabelStyle'
})

const props = defineProps(labelStyleProps)
const emit = defineEmits(labelStyleEmits)

const ns = useNamespace('label-style')

const layerSelectRef = ref()

const {
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  styleLayerTitlePair,
  labelsVisible,
  labelingInfo,
  labelField,
  fields,
  // 下面是计算属性
  showLayerSelect,
  wrapperComponent,
  isVisibleConfigurable,
  isFieldConfigurable,
  islabelPlacementConfigurable,
  isPointGeometryType,
  isLineGeometryType,
  isPolygonGeometryType,
  labelPlacements,
  // 下面是方法
  updateLayerLabelingInfo,
  handleLayerSelectChange,
  handleVisibleChange,
  handleFieldChange,
  handleSymbolChange
} = useLabelStyle(props, emit, layerSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
