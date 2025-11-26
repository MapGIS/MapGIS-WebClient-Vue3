<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-ui-group-tab
        title="数据源设置"
        :hasLeftMargin="false"
        tooltip="示例:http://<server>:<port>/igs/rest/services/{serverNmae}/FeatureServer"
      ></mapgis-ui-group-tab>
      <a-form-item :labelCol="{ span: 0 }" :wrapperCol="{ span: 24 }">
        <a-select
          v-model:value="currentDataSource"
          allowClear
          showSearch
          :notFoundContent="null"
          :options="dataSourceOptions"
          :disabled="fieldSelectDisabled"
          @change="handleCurrentDataSourceChange"
          placeholder="请选择或搜索数据源"
        />
      </a-form-item>
      <mapgis-ui-group-tab title="参数设置" :hasLeftMargin="false"></mapgis-ui-group-tab>
      <a-form-item label="开始时间字段" :labelCol="{ span: 10 }">
        <a-select
          v-model:value="startTimeField"
          allowClear
          :disabled="fieldSelectDisabled"
          :options="dataSourceFieldOptions"
          placeholder="请选择字段"
        />
      </a-form-item>
      <a-form-item label="结束时间字段" :labelCol="{ span: 10 }">
        <a-select
          v-model:value="endTimeField"
          allowClear
          :options="dataSourceFieldOptions"
          :disabled="fieldSelectDisabled"
          placeholder="请选择字段"
        />
      </a-form-item>
      <a-form-item label="生长高度字段" :labelCol="{ span: 10 }">
        <a-select
          v-model:value="heightField"
          allowClear
          :options="dataSourceFieldOptions"
          :disabled="fieldSelectDisabled"
          placeholder="请选择字段"
        />
      </a-form-item>
      <mapgis-ui-group-tab title="是否显示网格" :hasLeftMargin="false">
        <template #handle>
          <a-switch v-model:checked="showGrid" size="small" />
        </template>
      </mapgis-ui-group-tab>
      <div v-show="showColorsRange">
        <a-form-item label="分段专题值"></a-form-item>
        <a-form-item :wrapperCol="{ span: 24 }">
          <a-range-picker v-model:value="currentDataSourceDatePickerValue" disabled show-time />
        </a-form-item>
        <a-form-item :wrapperCol="{ span: 24 }">
          <mapgis-ui-colors-setting
            v-model:items="colorsRange"
            configLabel="颜色"
            valueLabel="时间段"
            configColumnWidth="25%"
          />
        </a-form-item>
      </div>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis" :disabled="isSimulation">开始模拟</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { cityGrowProps, cityGrowEmits } from './types'
import { useCityGrow } from './use-city-grow'

defineOptions({
  name: 'Mapgis3dCityGrow'
})

const props = defineProps(cityGrowProps)
const emit = defineEmits(cityGrowEmits)

const ns = useNamespace('3d-city-grow')

const {
  currentDataSource,
  dataSourceOptions,
  startTimeField,
  endTimeField,
  heightField,
  dataSourceFieldOptions,
  showGrid,
  showColorsRange,
  fieldSelectDisabled,
  currentDataSourceDatePickerValue,
  colorsRange,
  isSimulation,
  handleCurrentDataSourceChange,
  analysis,
  clearState
} = useCityGrow(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/popup.less';
</style>
