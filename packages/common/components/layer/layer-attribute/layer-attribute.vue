<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 10 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="checkedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
        />
      </a-form-item>
      <a-form-item label="图层名称" v-else>
        <div :title="layerInfo.title" :class="ns.e('layer-name')">
          {{ layerInfo.title }}
        </div>
      </a-form-item>
      <!-- 文本类型 -->
      <template v-for="(config, key) in labelUIConfig" :key="key">
        <a-form-item :key="key" :label="config.label" v-if="config.type === LayerAttributeType.label">
          <a-input
            v-model:value="layerInfo[config.field]"
            @change="changeLayerAttribute(config.field)"
            placeholder="请输入值..."
          />
        </a-form-item>
      </template>

      <!-- 布尔类型 -->
      <template v-for="(config, key) in booleanUIConfig" :key="key">
        <a-form-item :key="key" v-if="config.type === LayerAttributeType.boolean">
          <template #label>
            <span style="padding-right: 3px">{{ config.label }}</span>
            <a-tooltip v-if="config.description" placement="topLeft" :title="config.description">
              <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
            </a-tooltip>
          </template>
          <a-switch
            size="small"
            v-model:checked="layerInfo[config.field]"
            @change="changeLayerAttribute(config.field)"
          />
        </a-form-item>
      </template>

      <!-- 下拉框类型 -->
      <template v-for="(config, key) in selectUIConfig" :key="key">
        <a-form-item :key="key" :label="config.label" v-if="config.type === LayerAttributeType.select">
          <a-select v-model:value="layerInfo[config.field]" @change="changeLayerAttribute(config.field)">
            <a-select-option
              v-for="selectConfig in getSelectConfigs(config, layerInfo)"
              :value="selectConfig.value"
              :key="selectConfig.key"
              >{{ selectConfig.key }}</a-select-option
            >
          </a-select>
        </a-form-item>
      </template>

      <!-- 下拉框类型 -->
      <template v-for="(config, key) in activeLayerUIConfig" :key="key">
        <!-- 当前激活的子图层 -->
        <a-form-item
          :key="key"
          :label="config.label"
          v-if="config.type === LayerAttributeType.activeLayer && layerInfo.activeLayer"
        >
          <a-select v-model:value="layerInfo.activeLayer.id" @change="changeActiveLayer(layerInfo.activeLayer.id)">
            <a-select-option
              v-for="selectConfig in config.formatFunction(layerInfo)"
              :value="selectConfig.value"
              :key="selectConfig.key"
              >{{ selectConfig.key }}</a-select-option
            >
          </a-select>
        </a-form-item>
      </template>

      <!-- 透明度类型 -->
      <template v-for="(config, key) in opacityUIConfig" :key="key">
        <a-form-item :key="key" :label="config.label" v-if="showOpacity && config.type === LayerAttributeType.opacity">
          <a-row>
            <a-col :span="11" :class="ns.e('opacity_slider')">
              <a-slider
                v-model:value="layerInfo.opacity"
                :min="0"
                :max="1"
                :step="0.01"
                @change="changeLayerAttribute('opacity')"
              />
            </a-col>
            <a-col :span="13">
              <a-input-number
                v-model:value="layerInfo.opacity"
                :min="0"
                :max="1"
                :step="0.01"
                :controls="false"
                addon-after="%"
                @change="changeLayerAttribute('opacity')"
              />
            </a-col>
          </a-row>
        </a-form-item>
      </template>

      <!-- 折叠面板类型 -->
      <a-collapse expandIconPosition="end">
        <template v-for="(config, key) in collapseUIConfig" :key="key">
          <!-- 可见比例尺类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.scale" :key="key" :header="`${config.label}`">
            <!-- 宽度 -->
            <a-form-item label="最小比例尺">
              <a-input-number
                addon-before="1 : "
                v-model:value="layerInfo.minScale"
                @change="changeLayerAttribute('minScale')"
              />
            </a-form-item>
            <!-- 高度 -->
            <a-form-item label="最大比例尺">
              <a-input-number
                addon-before="1 : "
                v-model:value="layerInfo.maxScale"
                @change="changeLayerAttribute('maxScale')"
              />
            </a-form-item>
          </a-collapse-panel>

          <!-- Token类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.token" :key="key" :header="`${config.label}`">
            <!-- 宽度 -->
            <a-form-item label="Token名">
              <a-input v-model:value="layerInfo.tokenKey" @change="changeLayerAttribute('tokenKey')" />
            </a-form-item>
            <!-- 高度 -->
            <a-form-item label="Token值">
              <a-input v-model:value="layerInfo.tokenValue" @change="changeLayerAttribute('tokenValue')" />
            </a-form-item>
          </a-collapse-panel>

          <!-- 请求头类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.headers" :key="key" :header="`${config.label}`">
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="headersDataSource"
              :columns="headersColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'name'">
                  <a-input v-model:value="record.name" placeholder="请输入值..." @change="changeHeaders()" />
                </template>
                <template v-if="column.key === 'value'">
                  <a-input v-model:value="record.value" placeholder="请输入值..." @change="changeHeaders()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteHeader(record.id)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addHeader()">添加请求头</a-button>
            </div>
          </a-collapse-panel>

          <!-- 返回字段类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.outFields" :key="key" :header="`${config.label}`">
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="outFieldsDataSource"
              :columns="outFieldsColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'field'">
                  <a-input v-model:value="record.field" placeholder="请输入值..." @change="changeOutFields()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteOutField(record.id)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addOutField()">添加字段</a-button>
            </div>
          </a-collapse-panel>

          <!-- 高程模式类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.elevationInfo && layerInfo.elevationInfo"
            :key="key"
            :header="`${config.label}`"
          >
            <!-- 高程模式 -->
            <a-form-item label="模式">
              <a-select v-model:value="layerInfo.elevationInfo.mode" @change="changeElevationInfo()">
                <a-select-option
                  v-for="selectConfig in elevationInfoModeOptions"
                  :value="selectConfig.value"
                  :key="selectConfig.key"
                  >{{ selectConfig.key }}</a-select-option
                >
              </a-select>
            </a-form-item>
            <!-- 高程偏移 -->
            <a-form-item label="偏移">
              <a-input-number v-model:value="layerInfo.elevationInfo.offset" @change="changeElevationInfo()" />
            </a-form-item>
            <!-- 高度表达式 -->
            <a-form-item label="高度表达式">
              <a-input
                v-model:value="layerInfo.elevationInfo.featureExpressionInfo.expression"
                @change="changeElevationInfo()"
              />
            </a-form-item>
            <!-- 单位 -->
            <a-form-item label="单位">
              <a-select v-model:value="layerInfo.elevationInfo.unit" @change="changeElevationInfo()">
                <a-select-option
                  v-for="unitConfig in lengthUnitOptions"
                  :value="unitConfig.value"
                  :key="unitConfig.key"
                  >{{ unitConfig.key }}</a-select-option
                >
              </a-select>
            </a-form-item>
          </a-collapse-panel>

          <!-- 图片宽高类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.imageSize" :key="key" :header="`${config.label}`">
            <!-- 宽度 -->
            <a-form-item label="宽度">
              <a-input-number v-model:value="layerInfo.imageWidth" @change="changeLayerAttribute('imageWidth')" />
            </a-form-item>
            <!-- 高度 -->
            <a-form-item label="高度">
              <a-input-number v-model:value="layerInfo.imageHeight" @change="changeLayerAttribute('imageHeight')" />
            </a-form-item>
          </a-collapse-panel>

          <!-- 图片最大宽高类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.imageMaxSize"
            :key="key"
            :header="`${config.label}`"
          >
            <!-- 宽度 -->
            <a-form-item label="宽度">
              <a-input-number v-model:value="layerInfo.imageMaxWidth" @change="changeLayerAttribute('imageMaxWidth')" />
            </a-form-item>
            <!-- 高度 -->
            <a-form-item label="高度">
              <a-input-number
                v-model:value="layerInfo.imageMaxHeight"
                @change="changeLayerAttribute('imageMaxHeight')"
              />
            </a-form-item>
          </a-collapse-panel>

          <!-- 范围类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.extent && layerInfo.extent"
            :key="key"
            :header="`${config.label}`"
          >
            <!-- xmin -->
            <a-form-item label="xmin">
              <a-input-number v-model:value="layerInfo.extent.xmin" @change="changeExtent()" />
            </a-form-item>
            <!-- ymin -->
            <a-form-item label="ymin">
              <a-input-number v-model:value="layerInfo.extent.ymin" @change="changeExtent()" />
            </a-form-item>
            <!-- xmax -->
            <a-form-item label="xmax">
              <a-input-number v-model:value="layerInfo.extent.xmax" @change="changeExtent()" />
            </a-form-item>
            <!-- ymax -->
            <a-form-item label="ymax">
              <a-input-number v-model:value="layerInfo.extent.ymax" @change="changeExtent()" />
            </a-form-item>
          </a-collapse-panel>

          <!-- 瓦片显示模式类型 -->
          <a-collapse-panel
            v-if="
              config.type === LayerAttributeType.tileDisplayStrategy && isSupportTileDisplayStrategy(layerInfo.type)
            "
            :key="key"
            :header="`${config.label}`"
          >
            <!-- 瓦片显示模式 -->
            <a-form-item>
              <template #label>
                <span>显示策略</span>
                <a-tooltip title="超过瓦片的请求层级范围后，设置拉伸瓦片还是隐藏瓦片">
                  <mapgis-ui-iconfont type="mapgis-info-circle" />
                </a-tooltip>
              </template>

              <a-select
                v-model:value="layerInfo.tileDisplayStrategy"
                @change="changeLayerAttribute('tileDisplayStrategy')"
              >
                <a-select-option
                  v-for="selectConfig in tileDisplayStrategyOptions"
                  :value="selectConfig.value"
                  :key="selectConfig.key"
                  >{{ selectConfig.key }}</a-select-option
                >
              </a-select>
            </a-form-item>
            <!-- 层级范围 -->
            <a-form-item>
              <template #label>
                <span>层级范围</span>
                <a-tooltip
                  title="请求瓦片的层级范围，不在这个范围内不会发送瓦片请求，当显示模式设置为拉伸时，最小层级设置过大可能有性能问题"
                >
                  <mapgis-ui-iconfont type="mapgis-info-circle" />
                </a-tooltip>
              </template>
              <a-slider
                v-model:value="showLevelRange"
                range
                :min="0"
                :max="lodsDataSource.length - 1"
                :step="1"
                @change="changeShowLevelRange"
              />
            </a-form-item>
            <!-- 多层次细节数组 -->
            <div>多层次细节数组</div>
            <a-table
              size="small"
              tableLayout="fixed"
              :pagination="false"
              :dataSource="lodsDataSource"
              :columns="tileDisplaLodsColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'index'">
                  <span :style="{ color: getTextColorByLevel(record.index) }">{{ record.index }}</span>
                </template>
                <template v-if="column.key === 'levelValue'">
                  <span :style="{ color: getTextColorByLevel(record.index) }">{{ record.levelValue }}</span>
                </template>
                <template v-if="column.key === 'scale'">
                  <span
                    :title="record.scale"
                    :class="ns.e('lod_scale')"
                    :style="{ color: getTextColorByLevel(record.index) }"
                    >{{ record.scale }}</span
                  >
                </template>
              </template>
            </a-table>
          </a-collapse-panel>

          <!-- 瓦片信息类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.tileInfo && layerInfo.tileInfo"
            :key="key"
            :header="`${config.label}`"
          >
            <!-- DPI -->
            <a-form-item label="每英寸点数">
              <a-input-number @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.dpi" />
            </a-form-item>
            <!-- 图片格式 -->
            <a-form-item label="图片格式">
              <a-select @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.format">
                <a-select-option
                  v-for="selectConfig in pictureFormatOptions"
                  :value="selectConfig.value"
                  :key="selectConfig.key"
                  >{{ selectConfig.key }}</a-select-option
                >
              </a-select>
            </a-form-item>
            <!-- 裁图原点 -->
            <a-form-item label="裁图原点"> </a-form-item>
            <a-form-item label="X坐标">
              <a-input-number @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.origin.coordinates[0]" />
            </a-form-item>
            <a-form-item label="Y坐标">
              <a-input-number @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.origin.coordinates[1]" />
            </a-form-item>
            <!-- 图片大小 -->
            <a-form-item label="图片大小"> </a-form-item>
            <a-form-item label="width">
              <a-input-number @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.size[0]" />
            </a-form-item>
            <a-form-item label="height">
              <a-input-number @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.size[1]" />
            </a-form-item>
            <!-- 空间参考系 -->
            <a-form-item label="空间参考系"> </a-form-item>
            <a-form-item label="WKID">
              <a-input @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.spatialReference.wkid" />
            </a-form-item>
            <a-form-item label="WKT">
              <a-input @change="changeTileInfo()" v-model:value="layerInfo.tileInfo.spatialReference.wkt" />
            </a-form-item>
            <!-- 多层次细节数组 -->
            <div>多层次细节数组</div>
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="lodsDataSource"
              :columns="lodsColumns"
              style="margin-top: 10px"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'resolution'">
                  <a-input-number v-model:value="record.resolution" placeholder="请输入值..." @change="changeLODs()" />
                </template>
                <template v-if="column.key === 'levelValue'">
                  <a-input v-model:value="record.levelValue" placeholder="请输入值..." @change="changeLODs()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteLOD(record.levelValue)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addeLOD()">添加LOD</a-button>
            </div>
          </a-collapse-panel>

          <!-- 子域名设置类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.subDomains" :key="key" :header="`${config.label}`">
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="subDomainsDataSource"
              :columns="subDomainColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'subDomain'">
                  <a-input v-model:value="record.subDomain" placeholder="请输入值..." @change="changeSubDomains()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteSubDomain(record.index)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addSubDomain()">添加子域名</a-button>
            </div>
          </a-collapse-panel>

          <!-- 波段号设置类型 -->
          <a-collapse-panel v-if="config.type === LayerAttributeType.bandIds" :key="key" :header="`${config.label}`">
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="bandIdsDataSource"
              :columns="bandIdsColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'bandId'">
                  <a-input-number v-model:value="record.bandId" placeholder="请输入值..." @change="changeBandIds()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteBandId(record.index)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addeBandId()">添加</a-button>
            </div>
          </a-collapse-panel>

          <!-- 基地址替换类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.replaceStyleURL"
            :key="key"
            :header="`${config.label}`"
          >
            <a-form-item :key="key" label="启用替换">
              <a-switch
                size="small"
                v-model:checked="layerInfo.replaceStyleURL"
                :class="ns.e('collapse_label_icon')"
                @change="changeLayerAttribute('replaceStyleURL')"
              />
            </a-form-item>
            <a-form-item :key="key" label="替换正则" v-show="layerInfo.replaceStyleURL">
              <a-input
                v-model:value="layerInfo.replaceStyleURLRegExp"
                @change="changeLayerAttribute('replaceStyleURLRegExp')"
                placeholder="请输入值..."
              />
            </a-form-item>
          </a-collapse-panel>

          <!-- 额外属性类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.extendProps"
            :key="key"
            :header="`${config.label}`"
          >
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="extendPropsDataSource"
              :columns="extendPropsColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'name'">
                  <a-input v-model:value="record.name" placeholder="请输入值..." @change="changeExtendProps()" />
                </template>
                <template v-if="column.key === 'value'">
                  <a-input v-model:value="record.value" placeholder="请输入值..." @change="changeExtendProps()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteExtendProp(record.id)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addExtendProp()">添加属性</a-button>
            </div>
          </a-collapse-panel>

          <!-- 额外初始化参数类型 -->
          <a-collapse-panel
            v-if="config.type === LayerAttributeType.extensionOptions"
            :key="key"
            :header="`${config.label}`"
          >
            <a-table
              bordered
              size="small"
              :pagination="false"
              :dataSource="extensionOptionsDataSource"
              :columns="extensionOptionsColumns"
            >
              <template #bodyCell="{ column, record }">
                <template v-if="column.key === 'name'">
                  <a-input v-model:value="record.name" placeholder="请输入值..." @change="changeExtensionOptions()" />
                </template>
                <template v-if="column.key === 'value'">
                  <a-input v-model:value="record.value" placeholder="请输入值..." @change="changeExtensionOptions()" />
                </template>
                <template v-if="column.key === 'action'">
                  <mapgis-ui-iconfont
                    type="mapgis-delete"
                    :class="ns.e('delete_icon')"
                    @click="deleteExtensionOption(record.id)"
                  />
                </template>
              </template>
            </a-table>
            <div style="width: inherit; text-align: right">
              <a-button type="primary" :class="ns.e('add_subDomain')" @click="addExtensionOption()">添加参数</a-button>
            </div>
          </a-collapse-panel>
        </template>
      </a-collapse>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webClient-vue3-ui-hooks'
import { layerAttributeProps, layerAttributeEmits, LayerAttributeType } from './types'
import { useLayerAttribute } from './use-layer-attribute'

defineOptions({
  name: 'MapgisLayerAttribute'
})

const props = defineProps(layerAttributeProps)
const emit = defineEmits(layerAttributeEmits)

const ns = useNamespace('layer-attribute')

const layerSelectRef = ref()

const {
  layerInfo,
  subDomainsDataSource,
  bandIdsDataSource,
  lodsDataSource,
  headersDataSource,
  outFieldsDataSource,
  extendPropsDataSource,
  extensionOptionsDataSource,
  checkedLayerId,
  // 下面是计算属性
  showLayerSelect,
  showOpacity,
  pictureFormatOptions,
  // 下面是普通数据
  layerTypes,
  sublayerTypes,
  lengthUnitOptions,
  elevationInfoModeOptions,
  subDomainColumns,
  bandIdsColumns,
  lodsColumns,
  headersColumns,
  outFieldsColumns,
  extendPropsColumns,
  extensionOptionsColumns,
  labelUIConfig,
  booleanUIConfig,
  selectUIConfig,
  activeLayerUIConfig,
  opacityUIConfig,
  collapseUIConfig,
  tileDisplayStrategyOptions,
  showLevelRange,
  tileDisplaLodsColumns,
  // 下面是方法
  changeLayerAttribute,
  changeElevationInfo,
  changeExtent,
  changeSubDomains,
  addSubDomain,
  deleteSubDomain,
  changeBandIds,
  addeBandId,
  deleteBandId,
  deleteLOD,
  addeLOD,
  changeLODs,
  changeHeaders,
  addHeader,
  deleteHeader,
  addOutField,
  deleteOutField,
  changeOutFields,
  addExtendProp,
  deleteExtendProp,
  changeExtendProps,
  addExtensionOption,
  deleteExtensionOption,
  changeExtensionOptions,
  changeTileInfo,
  changeActiveLayer,
  getSelectConfigs,
  changeShowLevelRange,
  getTextColorByLevel,
  isSupportTileDisplayStrategy
} = useLayerAttribute(props, emit, layerSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
