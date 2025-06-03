<template>
  <div :class="[ns.b()]">
    <a-checkbox v-model:checked="continuous" style="padding-left: 8px">是否开启连续绘制</a-checkbox>
    <mapgis-ui-toolbar-command-group>
      <mapgis-ui-toolbar-command
        v-for="(item, i) in currentQueryTypes"
        :key="i"
        :title="item.label"
        :icon="item.icon"
        :active="item.id === activeQueryType"
        @click="handleCommandClick(item)"
      />
      <mapgis-ui-toolbar-command title="清除绘制" icon="mapgis-shanchu" @click="handleClearDrawClick" />
      <mapgis-ui-toolbar-command title="图层列表" icon="mapgis-legend" @click="handleShowLayerListClick" />
    </mapgis-ui-toolbar-command-group>
    <div v-show="showToleranceSettingPanel">
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="缓冲半径" tooltip="像素">
          <a-slider
            v-model:value="tolerance"
            :marks="sliderMarks"
            :min="0"
            :max="20"
            :tipFormatter="() => `${tolerance}像素`"
            :disabled="showNearDistanceInput"
          />
        </a-form-item>
        <mapgis-ui-switch-panel
          v-model:checked="showNearDistanceInput"
          label="手动输入"
          layout="horizontal"
          :labelCol="{ span: 9 }"
          :wrapperCol="{ span: 16 }"
          size="small"
        >
          <a-form-item label="缓冲半径">
            <a-input-number v-model:value="nearDistanceInfo.nearDistance" :min="1" :step="1" />
          </a-form-item>
          <a-form-item label="半径单位">
            <a-select v-model:value="nearDistanceInfo.nearDistanceUnit" :options="unitArrayOptions"></a-select>
          </a-form-item>
        </mapgis-ui-switch-panel>
      </mapgis-ui-setting-form>
    </div>
    <div v-show="isShowLayerList">
      <a-empty v-if="!layerListTree.length" />
      <a-tree
        v-model:checkedKeys="checkedKeys"
        checkable
        :tree-data="layerListTree"
        :field-names="{ title: 'title', children: 'sublayers' }"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { featureQueryProps, featureQueryEmits } from './types'
import { useFeatureQuery } from './use-feature-query'

defineOptions({
  name: 'MapgisFeatureQuery'
})

const props = defineProps(featureQueryProps)
const emit = defineEmits(featureQueryEmits)

const ns = useNamespace('feature-query')

const {
  continuous,
  currentQueryTypes,
  activeQueryType,
  tolerance,
  showToleranceSettingPanel,
  layerListTree,
  checkedKeys,
  sliderMarks,
  showNearDistanceInput,
  nearDistanceInfo,
  unitArrayOptions,
  isShowLayerList,
  handleCommandClick,
  handleClearDrawClick,
  handleShowLayerListClick,
  query,
  clear
} = useFeatureQuery(props, emit)

defineExpose({
  query,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
