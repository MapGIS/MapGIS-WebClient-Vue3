<template>
  <div :class="[ns.b()]">
    <div v-show="!showStatisticsResult">
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="数据图层" v-if="showLayerSelect">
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
        <a-form-item label="数据图层" v-if="!showLayerSelect">
          <div
            v-if="attributeStatisticsLayerTitlePair"
            :title="attributeStatisticsLayerTitlePair.tip"
            :class="ns.e('layer-name')"
          >
            {{ attributeStatisticsLayerTitlePair.title }}
          </div>
        </a-form-item>
        <a-form-item label="分组字段">
          <a-select placeholder="请选择分组字段" v-model:value="groupField" size="small">
            <a-select-option
              v-for="(item, index) in fieldData"
              :key="index"
              :value="item.name"
              :title="item.alias || item.name"
            >
              {{ item.alias || item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="分组模式">
          <a-select placeholder="请选择分组模式" v-model:value="groupMode" size="small">
            <a-select-option
              v-for="(item, index) in groupModeData"
              :key="index"
              :value="item.value"
              :title="item.label"
            >
              {{ item.label }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-if="showRangeNum" label="分段数">
          <a-input-number placeholder="请输入分段数" v-model:value="rangeNum" size="small" />
        </a-form-item>
        <a-form-item label="统计字段">
          <a-select
            v-model:value="statisticsField"
            mode="multiple"
            placeholder="请选择统计字段"
            :max-tag-count="4"
            size="small"
            allowClear
            @change="handlestatisticsFieldChange"
          >
            <a-select-option
              v-for="(item, index) in fieldData"
              :key="index"
              :value="item.alias || item.name"
              :title="item.alias || item.name"
            >
              {{ item.alias || item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="统计方式">
          <a-flex gap="small">
            <a-select placeholder="请选择" v-model:value="statisticsType" size="small">
              <a-select-option v-for="(item, index) in statisticsTypeData" :key="index" :value="item.value">
                {{ item.label }}
              </a-select-option>
            </a-select>
            <a-button size="small" type="primary" :disabled="!canStatistics" @click="handleStatisticsClick">
              统计
            </a-button>
          </a-flex>
        </a-form-item>
      </mapgis-ui-setting-form>
      <a-table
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
    </div>

    <div v-if="showStatisticsResult">
      <mapgis-ui-group-tab title="返回" :hasLeftMargin="false" :class="ns.m('home')" @click="handleReturnStatistics">
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <div :class="ns.m('result-content-type')">
        <a-radio-group v-model:value="showStatisticsResultType" size="small">
          <a-radio-button value="chart">统计图</a-radio-button>
          <a-radio-button value="dataView">数据视图</a-radio-button>
        </a-radio-group>
        <a-dropdown>
          <a-button v-if="showStatisticsDataView" size="small" type="link">
            <mapgis-ui-iconfont type="mapgis-download" />
          </a-button>
          <template #overlay>
            <a-menu @click="handleExportMenuClick">
              <a-menu-item key="jsonData"> json文件导出 </a-menu-item>
              <a-menu-item key="csvData"> csv文件导出 </a-menu-item>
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
            :pagination="{ size: 'small', showSizeChanger: false }"
            :columns="statisticsResultTableColumns"
            :data-source="statisticsResultTableData"
            :scroll="{ y: 150 }"
          ></a-table>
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
  showStatisticsResult,
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  showLayerSelect,
  attributeStatisticsLayerTitlePair,
  showRangeNum,
  groupField,
  fieldData,
  groupMode,
  rangeNum,
  groupModeData,
  statisticsType,
  statisticsTypeData,
  canStatistics,
  statisticsField,
  statisticsFieldTableColumn,
  statisticsFieldTableData,
  showStatisticsResultType,
  showStatisticsChart,
  showStatisticsDataView,
  statisticsResultTableColumns,
  statisticsResultTableData,
  handleLayerSelectChange,
  handlestatisticsFieldChange,
  handleStatisticsClick,
  handleReturnStatistics,
  handleExportMenuClick,
  clear
} = useAttributeStatistics(props, emit, layerSelectRef)

defineExpose({
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
