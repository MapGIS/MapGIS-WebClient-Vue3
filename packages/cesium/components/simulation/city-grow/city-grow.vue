<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <mapgis-ui-group-tab
        title="数据源设置"
        :hasLeftMargin="false"
        tooltip="http(s)://<server>:<port>/igs/rest/services/<serviceName>/FeatureServer/{layerId}"
      >
      </mapgis-ui-group-tab>
      <mapgis-service-select
        :defaultSupportedServiceProtocolTypes="serviceTypes"
        :serviceType="LayerType.IGSFeature"
        :serviceUrl="dataSource?.serviceUrl"
        :tokenKey="dataSource?.tokenKey"
        :tokenValue="dataSource?.tokenValue"
        :tokenAttachType="dataSource?.tokenAttachType"
        @serviceChange="handleDataSourceChange"
      >
      </mapgis-service-select>
      <mapgis-ui-group-tab title="参数设置" :hasLeftMargin="false"></mapgis-ui-group-tab>
      <a-form-item label="开始时间">
        <a-select
          v-model:value="startTimeField"
          allowClear
          :disabled="fieldSelectDisabled"
          :options="dataSourceFieldOptions"
          placeholder="请选择字段"
        />
      </a-form-item>
      <a-form-item label="结束时间">
        <a-select
          v-model:value="endTimeField"
          allowClear
          :options="dataSourceFieldOptions"
          :disabled="fieldSelectDisabled"
          placeholder="请选择字段"
        />
      </a-form-item>
      <a-form-item label="生长高度">
        <a-select
          v-model:value="heightField"
          allowClear
          :options="dataSourceFieldOptions"
          :disabled="fieldSelectDisabled"
          placeholder="请选择字段"
        />
      </a-form-item>
      <div v-show="showColorsRange">
        <mapgis-ui-group-tab title="生长时序配色" :hasLeftMargin="false" :isTitleBold="false"></mapgis-ui-group-tab>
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
      <a-button type="primary" @click="simulate" :disabled="isSimulateDisabled">开始模拟</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { cityGrowProps, cityGrowEmits } from './types'
import { useCityGrow } from './use-city-grow'
import { LayerType } from '@mapgis/webclient-common'

defineOptions({
  name: 'Mapgis3dCityGrow'
})

const props = defineProps(cityGrowProps)
const emit = defineEmits(cityGrowEmits)

const ns = useNamespace('3d-city-grow')

const {
  startTimeField,
  endTimeField,
  heightField,
  dataSourceFieldOptions,
  showColorsRange,
  fieldSelectDisabled,
  currentDataSourceDatePickerValue,
  colorsRange,
  // 计算属性
  serviceTypes,
  isSimulateDisabled,
  // 方法
  simulate,
  clearState,
  handleDataSourceChange
} = useCityGrow(props, emit)

defineExpose({
  simulate,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
<style lang="less">
@import './style/popup.less';
</style>
