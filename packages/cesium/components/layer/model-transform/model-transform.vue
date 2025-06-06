<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="vertical" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-divider>属性变换</a-divider>
      <a-form-item label="M3D模型" v-if="!layerId">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="['m3d-cache']"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-row type="flex">
        <a-col :span="3">
          <a-form-item label="" :class="ns.e('item_label')"> 位置 </a-form-item>
        </a-col>
        <a-col :span="3" :class="ns.e('item_label')">
          <mapgis-ui-iconfont
            @click="enabelTranslateTool"
            type="mapgis-moveto"
            :class="[activedToolType === ActivedTooolType.translateTool ? ns.e('actived_tool') : '']"
          />
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">经度</div>
            <a-input-number
              v-model:value="modelCenter.longitude"
              @change="translateModel(modelCenter)"
              :min="0"
              :step="0.0001"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">纬度</div>
            <a-input-number
              @change="translateModel(modelCenter)"
              v-model:value="modelCenter.latitude"
              :min="0"
              :step="0.0001"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">高度</div>
            <a-input-number
              @change="translateModel(modelCenter)"
              v-model:value="modelCenter.height"
              :min="0"
              :step="0.0001"
              style="width: 90%"
            />
          </div>
        </a-col>
      </a-row>
      <a-row type="flex">
        <a-col :span="3">
          <a-form-item label="" :class="ns.e('item_label')"> 旋转 </a-form-item>
        </a-col>
        <a-col :span="3" :class="ns.e('item_label')">
          <mapgis-ui-iconfont
            @click="enabelRotateTool"
            type="mapgis-rotate"
            :class="[activedToolType === ActivedTooolType.rotateTool ? ns.e('actived_tool') : '']"
          />
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">X</div>
            <a-input-number
              v-model:value="modelRotation.X"
              @change="rotateModel(modelRotation.X, 'X')"
              :min="0"
              :step="0.001"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">Y</div>
            <a-input-number
              v-model:value="modelRotation.Y"
              @change="rotateModel(modelRotation.Y, 'Y')"
              :min="0"
              :step="0.001"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">Z</div>
            <a-input-number
              v-model:value="modelRotation.Z"
              @change="rotateModel(modelRotation.Z, 'Z')"
              :min="0"
              :step="0.001"
              style="width: 90%"
            />
          </div>
        </a-col>
      </a-row>
      <a-row type="flex">
        <a-col :span="3">
          <a-form-item label="" :class="ns.e('item_label')"> 缩放 </a-form-item>
        </a-col>
        <a-col :span="3" :class="ns.e('item_label')">
          <mapgis-ui-iconfont
            @click="enabelScaleTool"
            type="mapgis-scale"
            :class="[activedToolType === ActivedTooolType.scaleTool ? ns.e('actived_tool') : '']"
          />
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">X</div>
            <a-input-number
              v-model:value="modelScale.X"
              :step="0.1"
              @change="scaleModel(modelScale)"
              :min="0"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">Y</div>
            <a-input-number
              v-model:value="modelScale.Y"
              :step="0.1"
              @change="scaleModel(modelScale)"
              :min="0"
              style="width: 90%"
            />
          </div>
        </a-col>
        <a-col :span="6">
          <div>
            <div slot="label" :class="ns.e('item_label_top')">Z</div>
            <a-input-number
              v-model:value="modelScale.Z"
              :step="0.1"
              @change="scaleModel(modelScale)"
              :min="0"
              style="width: 90%"
            />
          </div>
        </a-col>
      </a-row>
      <a-divider>
        矩阵变换
        <a-switch v-model:checked="showTransformPanel" />
      </a-divider>
      <a-row v-show="showTransformPanel">
        <a-button :class="ns.e('apply_button')" @change="changeModelTransform(transformString)">应用</a-button>
        <a-textarea
          @change="changeModelTransform(transformString)"
          v-model:value="transformString"
          placeholder="矩阵"
          :rows="6"
        />
      </a-row>
      <mapgis-ui-setting-footer>
        <a-button type="primary" class="edit-tool-button" style="width: 48%" @click="resetModelTransform">
          还原模型
        </a-button>
      </mapgis-ui-setting-footer>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelTransformProps, modelTransformEmits, ActivedTooolType } from './types'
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
  layerId,
  showTransformPanel,
  transformString,
  activedToolType,
  modelCenter,
  modelRotation,
  modelScale,
  enabelTranslateTool,
  enabelRotateTool,
  enabelScaleTool,
  translateModel,
  rotateModel,
  scaleModel,
  changeModelTransform,
  resetModelTransform,
  handleLayerSelectChange
} = useModelTransform(props, emit, layerSelectRef)

defineExpose({
  enabelTranslateTool,
  enabelRotateTool,
  enabelScaleTool,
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
