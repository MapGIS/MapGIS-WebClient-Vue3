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
      <div v-if="layerInfo">
        <template v-for="(config, key) in labelUIConfig" :key="key">
          <!-- 文本类型 -->
          <a-form-item
            :key="key"
            :label="config.label"
            v-if="config.type === LayerInfoShowType.label && defined(layerInfo[key])"
          >
            <div :title="getLabelTitle(config, layerInfo[key], layerInfo)">
              <a-dropdown :trigger="['contextmenu']">
                <div :class="ns.e('item_label')" :style="{ 'max-width': config.showCopyIcon ? '110px' : '144px' }">
                  {{ getLabelTitle(config, layerInfo[key], layerInfo) }}
                  <mapgis-ui-iconfont
                    v-if="config.showCopyIcon"
                    type="mapgis-daochu"
                    :class="ns.e('copy_icon')"
                    @click.stop="copyValue(layerInfo[key])"
                  />
                </div>
                <template #overlay>
                  <a-menu>
                    <a-menu-item key="1" @click="copyValue(layerInfo[key])">复制内容</a-menu-item>
                  </a-menu>
                </template>
              </a-dropdown>
            </div>
          </a-form-item>
        </template>

        <!-- 折叠面板类型 -->
        <a-collapse expandIconPosition="end">
          <template v-for="(config, key) in collapseUIConfig" :key="key">
            <!-- 请求头类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.headers && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-table
                bordered
                size="small"
                :pagination="false"
                :dataSource="getTableDataSourceByHeaders(layerInfo[key])"
                :columns="headersTableColumns"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'key'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.key" :class="ns.e('table_item_text')">{{ record.key }}</div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.key)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                  <template v-if="column.key === 'value'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.value" :class="ns.e('table_item_text')">{{ record.value }}</div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.value)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                </template>
              </a-table>
            </a-collapse-panel>
            <!-- 瓦片信息类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.tileInfo && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="瓦片大小">
                <div :class="ns.e('item_label')">
                  {{ layerInfo[key].size[0] + '*' + layerInfo[key].size[1] }}
                </div>
              </a-form-item>
              <a-form-item label="每英寸点数">
                <div :class="ns.e('item_label')">{{ layerInfo[key].dpi }}</div>
              </a-form-item>
              <a-form-item label="图片格式">
                <div :class="ns.e('item_label')">{{ layerInfo[key].format }}</div>
              </a-form-item>
              <a-form-item label="裁图原点">
                <div :class="ns.e('item_label')">
                  {{ '[' + String(layerInfo[key].origin.coordinates) + ']' }}
                </div>
              </a-form-item>
              <div>
                <div :class="ns.e('lods')">
                  级别信息
                  <mapgis-ui-iconfont
                    type="mapgis-daochu"
                    :class="ns.e('daochu_icon')"
                    @click.stop="copyValue(layerInfo[key].lods)"
                  />
                </div>
                <a-table
                  bordered
                  size="small"
                  :pagination="false"
                  :dataSource="getTableDataSourceByTileInfo(layerInfo[key])"
                  :columns="tileInfoTableColumns"
                >
                  <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'levelValue'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.levelValue" :class="ns.e('table_item_text')">
                          {{ record.levelValue }}
                        </div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.levelValue)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                    <template v-if="column.key === 'resolution'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.resolution" :class="ns.e('table_item_text')">{{ record.resolution }}</div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.resolution)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                    <template v-if="column.key === 'scale'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.scale" :class="ns.e('table_item_text')">{{ record.scale }}</div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.scale)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                  </template>
                </a-table>
              </div>
            </a-collapse-panel>
            <!-- 参照系类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.spatialReference && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="类型">
                <div :class="ns.e('item_label')">
                  {{ getSpatialReferenceType(layerInfo[key]) }}
                </div>
              </a-form-item>
              <a-form-item label="WKID" v-if="defined(layerInfo[key].wkid)">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">{{ layerInfo[key].wkid }}</div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkid)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="WKT" v-if="defined(layerInfo[key].wkt)">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')" :title="layerInfo[key].wkt">{{ layerInfo[key].wkt }}</div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkt)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
            </a-collapse-panel>
            <!-- 图层范围类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.extent && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="xmin">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ layerInfo[key].xmin }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkt)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="ymin">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ layerInfo[key].ymin }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkt)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="xmax">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ layerInfo[key].xmax }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkt)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="ymax">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ layerInfo[key].ymax }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo[key].wkt)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
            </a-collapse-panel>
            <!-- 子域名类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.subDomains && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-table
                bordered
                size="small"
                :pagination="false"
                :dataSource="getTableDataSourceByArray(layerInfo[key])"
                :columns="arrayColumns"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'index'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.index" :class="ns.e('table_item_text')">
                        {{ record.index }}
                      </div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.index)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                  <template v-if="column.key === 'subDomain'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.subDomain" :class="ns.e('table_item_text')">{{ record.subDomain }}</div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.subDomain)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                </template>
              </a-table>
            </a-collapse-panel>
            <!-- 波段号类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.bandIds && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-table
                bordered
                size="small"
                :pagination="false"
                :dataSource="getTableDataSourceByArray(layerInfo[key])"
                :columns="arrayColumns"
              >
                <template #bodyCell="{ column, record }">
                  <template v-if="column.key === 'index'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.index" :class="ns.e('table_item_text')">
                        {{ record.index }}
                      </div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.index)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                  <template v-if="column.key === 'value'">
                    <a-dropdown :trigger="['contextmenu']">
                      <div :title="record.value" :class="ns.e('table_item_text')">{{ record.value }}</div>
                      <template #overlay>
                        <a-menu>
                          <a-menu-item key="1" @click="copyValue(record.value)">复制内容</a-menu-item>
                        </a-menu>
                      </template>
                    </a-dropdown>
                  </template>
                </template>
              </a-table>
            </a-collapse-panel>
            <!-- 栅格信息类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.serviceRasterInfo && defined(layerInfo[key])"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="波段数量">
                <div :class="ns.e('item_label')">
                  {{ layerInfo[key].bandCount }}
                </div>
              </a-form-item>
              <a-form-item label="像素类型">
                <div :class="ns.e('item_label')">{{ layerInfo[key].pixelType }}</div>
              </a-form-item>
              <a-form-item label="栅格宽高">
                <div :class="ns.e('item_label')">{{ layerInfo[key].width + ', ' + layerInfo[key].height }}</div>
              </a-form-item>

              <a-form-item label="栅格像素大小">
                <div :class="ns.e('item_label')">
                  {{
                    '[ ' +
                    layerInfo[key].pixelSize.coordinates[0] +
                    ' , ' +
                    layerInfo[key].pixelSize.coordinates[1] +
                    ' ]'
                  }}
                </div>
              </a-form-item>
              <a-form-item label="直方图">
                <div :class="ns.e('item_label')">
                  {{ layerInfo[key].histograms ? '已启用' : '未启用' }}
                </div>
              </a-form-item>
              <a-form-item label="影像服务统计">
                <div :class="ns.e('item_label')">
                  {{ layerInfo[key].statistics ? '已启用' : '未启用' }}
                </div>
              </a-form-item>
              <div>
                <div :class="ns.e('lods')">
                  颜色色表
                  <mapgis-ui-iconfont
                    type="mapgis-daochu"
                    :class="ns.e('daochu_icon')"
                    @click.stop="copyValue(layerInfo[key].colormap)"
                  />
                </div>
                <a-table
                  bordered
                  size="small"
                  :dataSource="getTableDataSourceByColormap(layerInfo[key].colormap)"
                  :columns="colormapColumns"
                >
                  <template #bodyCell="{ column, record }">
                    <template v-if="column.key === 'red'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.red" :class="ns.e('table_item_text')">
                          {{ record.red }}
                        </div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.red)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                    <template v-if="column.key === 'green'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.green" :class="ns.e('table_item_text')">{{ record.green }}</div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.green)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                    <template v-if="column.key === 'blue'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.blue" :class="ns.e('table_item_text')">{{ record.blue }}</div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.blue)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                    <template v-if="column.key === 'alpha'">
                      <a-dropdown :trigger="['contextmenu']">
                        <div :title="record.alpha" :class="ns.e('table_item_text')">{{ record.alpha }}</div>
                        <template #overlay>
                          <a-menu>
                            <a-menu-item key="1" @click="copyValue(record.alpha)">复制内容</a-menu-item>
                          </a-menu>
                        </template>
                      </a-dropdown>
                    </template>
                  </template>
                </a-table>
              </div>
            </a-collapse-panel>
            <!-- token类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.token && defined(layerInfo.tokenValue)"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="Token名">
                <div :class="ns.e('item_label')">{{ layerInfo.tokenKey }}</div>
              </a-form-item>
              <a-form-item label="Token值">
                <div :class="ns.e('item_label')">{{ layerInfo.tokenValue }}</div>
              </a-form-item>
              <a-form-item label="附加方式">
                <div :class="ns.e('item_label')">{{ layerInfo.tokenAttachType }}</div>
              </a-form-item>
            </a-collapse-panel>
            <!-- 高程模式类型 -->
            <a-collapse-panel
              v-if="config.type === LayerInfoShowType.elevationInfo && defined(layerInfo.elevationInfo)"
              :key="key"
              :header="`${config.label}`"
            >
              <a-form-item label="模式">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ getElevationInfoMode(layerInfo.elevationInfo.mode) }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo.elevationInfo.mode)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="高程偏移">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">{{ layerInfo.elevationInfo.offset + ' 米' }}</div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo.elevationInfo.offset + ' 米')"
                        >复制内容</a-menu-item
                      >
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="高度表达式" v-if="defined(layerInfo.elevationInfo.featureExpressionInfo)">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">
                    {{ layerInfo.elevationInfo.featureExpressionInfo.expression }}
                  </div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo.elevationInfo.featureExpressionInfo.expression)"
                        >复制内容</a-menu-item
                      >
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
              <a-form-item label="单位">
                <a-dropdown :trigger="['contextmenu']">
                  <div :class="ns.e('item_label')">{{ getElevationInfoUnit(layerInfo.elevationInfo.unit) }}</div>
                  <template #overlay>
                    <a-menu>
                      <a-menu-item key="1" @click="copyValue(layerInfo.elevationInfo.unit)">复制内容</a-menu-item>
                    </a-menu>
                  </template>
                </a-dropdown>
              </a-form-item>
            </a-collapse-panel>
          </template>
        </a-collapse>
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webClient-vue3-ui-hooks'
import { layerInfoProps, layerInfoEmits, LayerInfoShowType } from './types'
import { useLayerInfo } from './use-layer-info'

defineOptions({
  name: 'MapgisLayerInfo'
})

const props = defineProps(layerInfoProps)
const emit = defineEmits(layerInfoEmits)

const ns = useNamespace('layer-info')

const layerSelectRef = ref()

const {
  layerInfo,
  checkedLayerId,
  // 下面是计算属性
  showLayerSelect,
  // 下面是普通数据
  defined,
  layerTypes,
  sublayerTypes,
  tileInfoTableColumns,
  headersTableColumns,
  arrayColumns,
  colormapColumns,
  labelUIConfig,
  collapseUIConfig,
  // 下面是方法
  getTableDataSourceByTileInfo,
  getTableDataSourceByHeaders,
  getTableDataSourceByArray,
  getTableDataSourceByColormap,
  copyValue,
  getSpatialReferenceType,
  getElevationInfoMode,
  getElevationInfoUnit,
  getLabelTitle
} = useLayerInfo(props, emit, layerSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
