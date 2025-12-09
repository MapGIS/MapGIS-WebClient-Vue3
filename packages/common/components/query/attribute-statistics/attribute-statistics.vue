<template>
  <div :class="[ns.b()]">
    <div v-show="!showStatisticsResult">
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="统计图层" v-if="showLayerSelect">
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
        <a-form-item label="过滤图层" v-else>
          <div
            v-if="attributeStatisticsLayerTitlePair"
            :title="attributeStatisticsLayerTitlePair.tip"
            :class="ns.e('layer-name')"
          >
            {{ attributeStatisticsLayerTitlePair.title }}
          </div>
        </a-form-item>
        <a-form-item label="分组字段">
          <a-select placeholder="请选择分组字段" v-model:value="groupField" @change="handleGroupFieldChange">
            <a-select-option v-for="field in groupFieldOptions" :key="field.name" :disabled="field.disabled">
              <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="分组模式">
          <a-select placeholder="请选择分组模式" v-model:value="groupMode" @change="handleGroupModeChange">
            <a-select-option
              v-for="item in groupModeOptions"
              :key="item.value"
              :value="item.value"
              :title="item.label"
              :disabled="item.disabled"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="showRangeNum" label="分段数">
          <a-input-number placeholder="请输入分段数" v-model:value="rangeNum" />
        </a-form-item>
        <a-form-item label="统计字段">
          <a-select
            v-model:value="statisticsFields"
            mode="multiple"
            placeholder="请选择统计字段"
            :max-tag-count="2"
            allowClear
            @change="handleStatisticsFieldsChange"
          >
            <a-select-option v-for="field in statisticsFieldOptions" :key="field.name" :disabled="field.disabled">
              <span :title="field.alias || field.name"> {{ field.alias || field.name }}</span>
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="统计方式">
          <a-select placeholder="请选择" v-model:value="statisticsType" @change="handleStatisticsTypeChange">
            <a-select-option
              v-for="(item, index) in statisticsTypeOptions"
              :key="index"
              :value="item.value"
              :disabled="item.disabled"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
      </mapgis-ui-setting-form>
      <a-table
        v-if="statisticsFields.length"
        bordered
        size="small"
        :pagination="false"
        :columns="statisticsFieldTableColumn"
        :data-source="statisticsFieldTableData"
        :scroll="{ y: 150 }"
      >
        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'color'">
            <mapgis-ui-color-picker
              v-model:color="record.color"
              :disableAlpha="false"
              :showColorText="false"
              @change="val => (record.color = val)"
            />
          </template>
        </template>
      </a-table>
      <a-button :class="ns.m('submit')" block type="primary" :disabled="!canStatistics" @click="statistics">
        统计
      </a-button>
    </div>
    <div v-if="showStatisticsResult">
      <mapgis-ui-group-tab
        title="返回"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnStatisticsSetting"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <div :class="ns.e('result-type')">
        <a-radio-group v-model:value="statisticsResultShowType" size="small">
          <a-radio-button value="chart"> 统计图 </a-radio-button>
          <a-radio-button value="dataView"> 数据视图 </a-radio-button>
        </a-radio-group>
        <a-dropdown>
          <a-button v-if="showStatisticsDataView" shape="circle" size="small">
            <mapgis-ui-iconfont type="mapgis-download" />
          </a-button>
          <template #overlay>
            <a-menu @click="handleExportMenuClick">
              <a-menu-item key="json"> 导出为JSON </a-menu-item>
              <a-menu-item key="csv"> 导出为CSV </a-menu-item>
            </a-menu>
          </template>
        </a-dropdown>
      </div>
      <div :class="ns.e('result-content')">
        <div
          v-show="showStatisticsChart"
          id="attributeStatisticsChart"
          :class="ns.em('result-content', 'chart-container')"
        ></div>
        <div v-show="showStatisticsDataView" :class="ns.em('result-content', 'table-container')">
          <a-table
            bordered
            size="small"
            :pagination="{ size: 'small', showSizeChanger: false, showLessItems: true }"
            :columns="statisticsResultTableColumns"
            :data-source="statisticsResultTableData"
            :scroll="{ y: 150 }"
          >
          </a-table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { attributeStatisticsProps, attributeStatisticsEmits } from './types'
import { useAttributeStatistics } from './use-attribute-statistics'

defineOptions({
  name: 'MapgisAttributeStatistics'
})

const props = defineProps(attributeStatisticsProps)
const emit = defineEmits(attributeStatisticsEmits)

const ns = useNamespace('attribute-statistics')

const layerSelectRef = ref()

const {
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  groupFieldOptions,
  statisticsFieldOptions,
  groupField,
  groupMode,
  groupModeOptions,
  rangeNum,
  statisticsType,
  statisticsTypeOptions,
  statisticsFields,
  statisticsFieldTableColumn,
  statisticsFieldTableData,
  showStatisticsResult,
  statisticsResultShowType,
  statisticsResultTableColumns,
  statisticsResultTableData,
  // 下面是计算属性
  showLayerSelect,
  attributeStatisticsLayerTitlePair,
  canStatistics,
  showRangeNum,
  showStatisticsChart,
  showStatisticsDataView,
  // 下面是方法
  statistics,
  clearState,
  handleLayerSelectChange,
  handleGroupFieldChange,
  handleGroupModeChange,
  handleStatisticsFieldsChange,
  handleStatisticsTypeChange,
  handleReturnStatisticsSetting,
  handleExportMenuClick
} = useAttributeStatistics(props, emit, layerSelectRef)

defineExpose({
  statistics,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
