<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">模型缓存图层</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>当前功能目前支持M3D 2.0及以上版本格式、3D Tiles 1.0和3D Tiles 1.1版本格式</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="checkedLayerIds"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :filterLayerCallBack="filterLayerCallBack"
          @change="handleLayerChange"
        />
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">分组字段</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>确定爆炸时把哪些字段做为一组</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-select v-model:value="explosionField">
          <a-select-option v-for="option in explosionFieldList" :key="option.field" :value="option.field">
            {{ option.field }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <!-- 爆炸方式 -->
      <a-form-item label="爆炸方式">
        <a-select v-model:value="explosionType">
          <a-select-option :value="ExplosionType.Axis">轴向</a-select-option>
          <a-select-option :value="ExplosionType.Radius">径向</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item>
        <template #label>
          <span style="padding-right: 3px">分组方式</span>
          <a-tooltip placement="topLeft">
            <template #title>
              <span>
                单值：每一个字段值对应一个平移向量；分段：在某一范围内的字段值对应一个平移向量,
                且只对字段值类型为数值的字段生效。平移向量决定爆炸的效果
              </span>
            </template>
            <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
          </a-tooltip>
        </template>
        <a-select
          v-model:value="explosionGroupType"
          :disabled="!enableExplosionGroup || explosionType === ExplosionType.Radius"
        >
          <a-select-option :value="ExplosionGroupType.Unique">单值</a-select-option>
          <a-select-option :value="ExplosionGroupType.Range">分段</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item v-if="explosionGroupType === ExplosionGroupType.Range" label="初始分段数">
        <a-input-number v-model:value="segments" :step="1" :min="1" :max="maxSegments" />
      </a-form-item>
      <a-form-item v-if="explosionType === ExplosionType.Axis" label="爆炸方向">
        <a-select v-model:value="explosionDirection">
          <a-select-option :value="ExplosionAxis.X">X 轴</a-select-option>
          <a-select-option :value="ExplosionAxis.Y">Y 轴</a-select-option>
          <a-select-option :value="ExplosionAxis.Z">Z 轴</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="爆炸距离">
        <a-input-number v-model:value="explosionDistance" :step="1" addon-after="米" />
      </a-form-item>
      <!-- 返回字段类型 -->
      <mapgis-ui-switch-panel
        label="高级设置"
        layout="horizontal"
        :labelCol="{ span: 8 }"
        :wrapperCol="{ span: 16 }"
        size="small"
      >
        <mapgis-ui-classification-setting
          v-model:items="explosionFieldsDataSource"
          configLabel="平移向量"
          valueLabel="字段值"
          :minUniqueItemCount="0"
          :minRangeItemCount="0"
          :uniqueValue="explosionGroupType === ExplosionGroupType.Unique"
          uniqueItemCountEditable
          rangeItemCountEditable
          configColumnWidth="30%"
        >
        </mapgis-ui-classification-setting>
      </mapgis-ui-switch-panel>
      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" :disabled="!enableAnalysis" @click="analysis">分析</a-button>
        <a-button @click="clearState">清除</a-button>
      </mapgis-ui-setting-footer>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelExplosionProps, modelExplosionEmits, ExplosionGroupType, ExplosionAxis, ExplosionType } from './types'
import { useModelExplosion } from './use-model-explosion'
import { ref } from 'vue'

defineOptions({
  name: 'Mapgis3dModelExplosion'
})

const props = defineProps(modelExplosionProps)
const emit = defineEmits(modelExplosionEmits)

const ns = useNamespace('3d-model-explosion')

const layerSelectRef = ref()

const {
  checkedLayerIds,
  layerTypes,
  sublayerTypes,
  segments,
  maxSegments,
  enableExplosionGroup,
  explosionType,
  explosionGroupType,
  explosionFieldList,
  explosionField,
  explosionDistance,
  explosionDirection,
  explosionFieldsDataSource,
  // 计算属性
  enableAnalysis,
  // 方法
  analysis,
  clearState,
  handleLayerChange,
  filterLayerCallBack
} = useModelExplosion(props, emit, layerSelectRef)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
