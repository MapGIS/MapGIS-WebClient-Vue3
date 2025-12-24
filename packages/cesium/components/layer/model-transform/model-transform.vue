<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="showLayerSelect">
        <template #label>
          <span style="padding-right: 3px">模型缓存图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>当前功能目前仅支持M3D 1.0、M3D 2.0、3D Tiles 格式</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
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
      <a-form-item label="模型缓存图层" v-else>
        <div v-if="transformLayerTitlePair" :title="transformLayerTitlePair.tip" :class="ns.e('layer-name')">
          {{ transformLayerTitlePair.title }}
        </div>
      </a-form-item>
      <mapgis-ui-group-tab title="位置" :isTitleBold="false" tooltip="定位点在模型包围球的中心点">
        <template #handle>
          <mapgis-ui-iconfont
            @click="enableTranslateTool"
            type="mapgis-moveto"
            :class="[
              ns.e('operation'),
              activedToolType === ModelTransformType.translateTool && ns.em('operation', 'active')
            ]"
          />
        </template>
      </mapgis-ui-group-tab>
      <a-form-item :labelCol="{ span: 0 }" :wrapperCol="{ span: 24 }">
        <a-row :gutter="8">
          <a-col :span="8">
            <a-input-number
              v-model:value="modelCenter.longitude"
              @change="translateModel(modelCenter)"
              :min="0"
              :step="0.0001"
            >
              <template #addonBefore>
                <a-tooltip title="经度">
                  <mapgis-ui-iconfont type="mapgis-xzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number
              @change="translateModel(modelCenter)"
              v-model:value="modelCenter.latitude"
              :min="0"
              :step="0.0001"
            >
              <template #addonBefore>
                <a-tooltip title="纬度">
                  <mapgis-ui-iconfont type="mapgis-yzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number @change="translateModel(modelCenter)" v-model:value="modelCenter.height" :step="1">
              <template #addonBefore>
                <a-tooltip title="高度">
                  <mapgis-ui-iconfont type="mapgis-Zzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
      </a-form-item>
      <mapgis-ui-group-tab title="旋转" :isTitleBold="false" tooltip="旋转中心是模型包围球的中心点">
        <template #handle>
          <mapgis-ui-iconfont
            @click="enableRotateTool"
            type="mapgis-rotate"
            :class="[
              ns.e('operation'),
              activedToolType === ModelTransformType.rotateTool && ns.em('operation', 'active')
            ]"
          />
        </template>
      </mapgis-ui-group-tab>
      <a-form-item :labelCol="{ span: 0 }" :wrapperCol="{ span: 24 }">
        <a-row :gutter="8">
          <a-col :span="8">
            <a-input-number v-model:value="modelRotation.X" @change="rotateModel(modelRotation.X, 'X')" :step="0.1">
              <template #addonBefore>
                <a-tooltip title="X轴旋转">
                  <mapgis-ui-iconfont type="mapgis-Xzhouxuanzhuan" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number v-model:value="modelRotation.Y" @change="rotateModel(modelRotation.Y, 'Y')" :step="0.1">
              <template #addonBefore>
                <a-tooltip title="Y轴旋转">
                  <mapgis-ui-iconfont type="mapgis-yzhouxuanzhuan" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number v-model:value="modelRotation.Z" @change="rotateModel(modelRotation.Z, 'Z')" :step="0.1">
              <template #addonBefore>
                <a-tooltip title="Z轴旋转">
                  <mapgis-ui-iconfont type="mapgis-Zzhouxuanzhuan" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
      </a-form-item>
      <mapgis-ui-group-tab title="缩放" :isTitleBold="false" tooltip="缩放的中心点在模型局部坐标系的原点">
        <template #handle>
          <mapgis-ui-iconfont
            @click="enableScaleTool"
            type="mapgis-scale"
            :class="[
              ns.e('operation'),
              activedToolType === ModelTransformType.scaleTool && ns.em('operation', 'active')
            ]"
          />
        </template>
      </mapgis-ui-group-tab>
      <a-form-item :labelCol="{ span: 0 }" :wrapperCol="{ span: 24 }">
        <a-row :gutter="8">
          <a-col :span="8">
            <a-input-number v-model:value="modelScale.X" @change="scaleModel(modelScale)" :step="0.1" :min="0">
              <template #addonBefore>
                <a-tooltip title="X轴缩放">
                  <mapgis-ui-iconfont type="mapgis-xzhousuofang" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number v-model:value="modelScale.Y" @change="scaleModel(modelScale)" :step="0.1" :min="0">
              <template #addonBefore>
                <a-tooltip title="Y轴缩放">
                  <mapgis-ui-iconfont type="mapgis-yzhousuofang" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="8">
            <a-input-number v-model:value="modelScale.Z" @change="scaleModel(modelScale)" :step="0.1" :min="0">
              <template #addonBefore>
                <a-tooltip title="Z轴缩放">
                  <mapgis-ui-iconfont type="mapgis-Zzhousuofang" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
      </a-form-item>
      <mapgis-ui-group-tab title="矩阵变换" :isTitleBold="false">
        <template #handle>
          <a-flex align="center">
            <a-switch v-model:checked="showMatrixTransform" size="small" />
            <a-button
              :class="ns.e('apply')"
              v-show="showMatrixTransform"
              @click="changeModelTransform(transformString)"
              type="primary"
              size="small"
            >
              应用
            </a-button>
          </a-flex>
        </template>
      </mapgis-ui-group-tab>
      <a-form-item :labelCol="{ span: 0 }" :wrapperCol="{ span: 24 }" v-show="showMatrixTransform">
        <a-textarea
          @change="changeModelTransform(transformString)"
          v-model:value="transformString"
          placeholder="请输入矩阵内容"
          :rows="5"
        />
      </a-form-item>
      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" @click="resetModelTransform"> 还原模型 </a-button>
      </mapgis-ui-setting-footer>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelTransformProps, modelTransformEmits, ModelTransformType } from './types'
import { useModelTransform } from './use-model-transform'

defineOptions({
  name: 'Mapgis3dModelTransform'
})

const props = defineProps(modelTransformProps)
const emit = defineEmits(modelTransformEmits)

const ns = useNamespace('3d-model-transform')

const layerSelectRef = ref()

const {
  selectedLayerId,
  showMatrixTransform,
  transformString,
  activedToolType,
  modelCenter,
  modelRotation,
  modelScale,
  transformLayerTitlePair,
  showLayerSelect,
  layerTypes,
  sublayerTypes,
  enableTranslateTool,
  enableRotateTool,
  enableScaleTool,
  translateModel,
  rotateModel,
  scaleModel,
  changeModelTransform,
  resetModelTransform,
  handleLayerSelectChange
} = useModelTransform(props, emit, layerSelectRef)

defineExpose({
  enableTranslateTool,
  enableRotateTool,
  enableScaleTool,
  translateModel,
  rotateModel,
  scaleModel,
  changeModelTransform,
  resetModelTransform
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
