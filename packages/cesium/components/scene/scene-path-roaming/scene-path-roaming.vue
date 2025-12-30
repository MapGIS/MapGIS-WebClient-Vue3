<template>
  <div :class="[ns.b()]">
    <div v-show="showPathList">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="false"
        :data-source="paths"
        :class="[paths.length === 0 && ns.e('empty')]"
      >
        <a-empty :image="emptyImage" v-if="paths.length === 0" :class="[ns.em('empty', 'image')]">
          <template #description>
            <span> 选择下方添加路线按钮进行路线添加 </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab :title="`共${paths.length}条路线`">
            <template #handle>
              <mapgis-ui-toolbar :bordered="false" size="small">
                <template v-for="command in toolbarCommands" :key="command.id">
                  <mapgis-ui-toolbar-command
                    :title="command.label"
                    :icon="command.icon"
                    @click="handleCommandClick(command.action)"
                  />
                </template>
              </mapgis-ui-toolbar>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item :key="item.id" :class="ns.e('item')" @click="handlePathRoamingClick(item)">
            <span :class="ns.em('item', 'name')">{{ item.baseInfo.name }}</span>
            <mapgis-ui-icon-identity
              :title="pathCoordinates(item)"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-info"
              :width="16"
              :height="16"
              @click.stop="handlePathCoordinateClick(item)"
            >
            </mapgis-ui-icon-identity>
            <mapgis-ui-icon-identity
              title="漫游"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-navigation"
              :width="16"
              :height="16"
              @click.stop="handlePathRoamingClick(item)"
            >
            </mapgis-ui-icon-identity>
            <mapgis-ui-icon-identity
              title="配置"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-setting"
              :width="16"
              :height="16"
              @click.stop="handlePathSettingClick(item)"
            >
            </mapgis-ui-icon-identity>
            <a-popconfirm
              title="确定删除该路线吗?"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handlePathDeleteClick(item)"
            >
              <mapgis-ui-icon-identity
                title="删除"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-delete"
                :width="16"
                :height="16"
                @click.stop
              >
              </mapgis-ui-icon-identity>
            </a-popconfirm>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')">
        <a-button @click="addPath()" type="primary" block>添加路线</a-button>
      </div>
    </div>
    <div v-if="showPathEdit">
      <mapgis-ui-group-tab title="路线列表" :hasLeftMargin="false" :class="ns.m('home')" @click="handleReturnPathList">
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="名称">
          <a-input v-model:value="basePathInfo.name" placeholder="请输入漫游路线名称" allow-clear />
        </a-form-item>
      </mapgis-ui-setting-form>
      <mapgis-ui-group-tab title="路线坐标">
        <template #handle>
          <mapgis-ui-iconfont
            title="添加坐标"
            :class="[ns.e('operation'), ns.em('operation', 'pick')]"
            @click="handlePickPathCoordinate"
            type="mapgis-crosshair"
          />
        </template>
      </mapgis-ui-group-tab>
      <a-table
        :columns="basePathInfo.tableColumns"
        :data-source="basePathInfo.coordinates"
        :pagination="pagination"
        size="small"
        :scroll="{ x: 288, y: '40vh' }"
      >
        <template #bodyCell="{ text, record, column }">
          <template v-if="column.dataIndex === 'x'">
            <span v-if="!record.editable" :title="text">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].x"></a-input>
          </template>
          <template v-if="column.dataIndex === 'y'">
            <span v-if="!record.editable" :title="text">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].y"></a-input>
          </template>
          <template v-if="column.dataIndex === 'z'">
            <span v-if="!record.editable" :title="text">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].z"></a-input>
          </template>
          <template v-if="column.dataIndex === 'operation'">
            <a-flex v-if="!record.editable" gap="small">
              <mapgis-ui-icon-identity
                title="编辑"
                :class="[ns.em('path', 'icon')]"
                icon="mapgis-bianji1"
                :width="13"
                :height="13"
                @click="handlePathPositionEditClick(record)"
              >
              </mapgis-ui-icon-identity>
              <a-popconfirm
                title="确定删除该点位吗?"
                ok-text="确定"
                cancel-text="取消"
                @confirm="handlePathPositionDeleteClick(record)"
              >
                <mapgis-ui-icon-identity
                  title="删除"
                  :class="[ns.em('path', 'icon')]"
                  icon="mapgis-shanchu"
                  :width="13"
                  :height="13"
                >
                </mapgis-ui-icon-identity>
              </a-popconfirm>
            </a-flex>
            <a-flex v-else gap="small">
              <mapgis-ui-icon-identity
                title="保存"
                :class="[ns.em('path', 'icon')]"
                icon="mapgis-save"
                :width="14"
                :height="14"
                @click="handlePathPositionEditSaveClick(record)"
              >
              </mapgis-ui-icon-identity>
              <mapgis-ui-icon-identity
                title="取消"
                :class="[ns.em('path', 'icon')]"
                icon="mapgis-close"
                :width="14"
                :height="14"
                @click="handlePathPositionEditCloseClick(record)"
              >
              </mapgis-ui-icon-identity>
            </a-flex>
          </template>
        </template>
      </a-table>
      <mapgis-ui-setting-footer :divider="false">
        <a-button @click="handleAddPathCancel"> 取消 </a-button>
        <a-button type="primary" @click="handleAddPathOk" :disabled="basePathInfo.coordinates.length < 2">
          完成
        </a-button>
      </mapgis-ui-setting-footer>
    </div>
    <div v-if="showRoamingEdit">
      <mapgis-ui-group-tab
        :title="currentEditRoamingBaseInfo.name"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnPathList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="移动速度">
          <a-input-number
            v-model:value="currentEditRoamingParameters.speed"
            :min="1"
            :disabled="isStartRoaming"
            addon-after="公里/小时"
          />
        </a-form-item>
        <a-form-item label="高程类型">
          <a-select
            v-model:value="currentEditRoamingParameters.elevationType"
            :disabled="isStartRoaming"
            placeholder="请选择漫游高程类型"
          >
            <a-select-option :value="'addition'">附加高程</a-select-option>
            <a-select-option :value="'absolute'">绝对高程</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="高程">
          <a-input-number
            v-model:value="currentEditRoamingParameters.exHeight"
            :min="0"
            :disabled="isStartRoaming"
            addon-after="米"
          />
        </a-form-item>
        <a-form-item label="视角">
          <a-select
            v-model:value="currentEditRoamingParameters.animationType"
            placeholder="请选择漫游视角"
            @change="handleAnimationTypeChange"
          >
            <a-select-option :value="1">跟随</a-select-option>
            <a-select-option :value="2">锁定第一视角</a-select-option>
            <a-select-option :value="3">上帝视角</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-show="currentEditRoamingParameters.animationType !== 1" label="方位角">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[-180, 180]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingParameters.heading"
            addonAfter="度"
            @change="handleRoamingParameterChange('heading', $event)"
          />
        </a-form-item>
        <a-form-item v-show="currentEditRoamingParameters.animationType === 2" label="俯仰角">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[-180, 180]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingParameters.pitch"
            addonAfter="度"
            @change="handleRoamingParameterChange('pitch', $event)"
          />
        </a-form-item>
        <a-form-item label="距离" v-show="currentEditRoamingParameters.animationType === 3">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 2000]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingParameters.range"
            addonAfter="米"
            @change="handleRoamingParameterChange('range', $event)"
          />
        </a-form-item>
        <a-form-item label="插值">
          <a-select
            v-model:value="currentEditRoamingParameters.interpolationAlgorithm"
            :disabled="isStartRoaming"
            placeholder="请选择漫游插值方式"
          >
            <a-select-option value="LinearApproximation">线性近似</a-select-option>
            <a-select-option value="LagrangePolynomialApproximation">拉格朗日插值</a-select-option>
            <a-select-option value="HermitePolynomialApproximation">埃尔米特插值</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-show="models.length" label="模型">
          <a-select
            v-model:value="currentEditRoamingParameters.modelUrl"
            :options="models"
            :disabled="isStartRoaming"
            placeholder="请选择漫游模型"
            @change="handleModelChange"
          ></a-select>
        </a-form-item>
        <div v-show="currentEditRoamingParameters.modelUrl">
          <a-form-item label="缩放比例">
            <a-input-number
              v-model:value="currentEditRoamingParameters.modelScale"
              :min="0"
              :step="0.1"
              :disabled="isStartRoaming"
            ></a-input-number>
          </a-form-item>
          <mapgis-ui-group-tab title="模型朝向"></mapgis-ui-group-tab>
          <a-form-item label="方位角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-180, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelHeading"
              addonAfter="度"
              @change="handleRoamingParameterChange('modelHeading', $event)"
            />
          </a-form-item>
          <a-form-item label="俯仰角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-180, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelPitch"
              addonAfter="度"
              @change="handleRoamingParameterChange('modelPitch', $event)"
            />
          </a-form-item>
          <a-form-item label="翻滚角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-180, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelRoll"
              addonAfter="度"
              @change="handleRoamingParameterChange('modelRoll', $event)"
            />
          </a-form-item>
          <div v-show="currentEditRoamingParameters.animationType === 2">
            <mapgis-ui-group-tab title="模型偏移值" tooltip="第一人称视角下，相机焦点的偏移值"> </mapgis-ui-group-tab>
            <a-form-item label="向前">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingParameters.firstPersonCameraFocusOffset.offsetX"
                addonAfter="米"
                @change="handleRoamingParameterChange('firstPersonCameraFocusOffset.offsetX', $event)"
              />
            </a-form-item>
            <a-form-item label="向左">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingParameters.firstPersonCameraFocusOffset.offsetY"
                addonAfter="米"
                @change="handleRoamingParameterChange('firstPersonCameraFocusOffset.offsetY', $event)"
              />
            </a-form-item>
            <a-form-item label="向上">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingParameters.firstPersonCameraFocusOffset.offsetZ"
                addonAfter="米"
                @change="handleRoamingParameterChange('firstPersonCameraFocusOffset.offsetZ', $event)"
              />
            </a-form-item>
          </div>
          <mapgis-ui-group-tab title="模型平移值" tooltip="模型相对自身的平移值"> </mapgis-ui-group-tab>
          <a-form-item label="向前">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelOffset.offsetX"
              addonAfter="米"
              @change="handleRoamingParameterChange('modelOffset.offsetX', $event)"
            />
          </a-form-item>
          <a-form-item label="向左">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelOffset.offsetY"
              addonAfter="米"
              @change="handleRoamingParameterChange('modelOffset.offsetY', $event)"
            />
          </a-form-item>
          <a-form-item label="向上">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingParameters.modelOffset.offsetZ"
              addonAfter="米"
              @change="handleRoamingParameterChange('modelOffset.offsetZ', $event)"
            />
          </a-form-item>
        </div>
        <a-row>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingParameters.isLoop"
              size="small"
              label="循环"
              @update:checked="handleRoamingParameterChange('isLoop', $event)"
            ></mapgis-ui-switch-panel>
          </a-col>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingParameters.showPath"
              size="small"
              label="显示路线"
              @update:checked="handleRoamingParameterChange('showPath', $event)"
            ></mapgis-ui-switch-panel>
          </a-col>
        </a-row>
        <a-row>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingParameters.showInfo"
              size="small"
              label="显示提示信息"
              @update:checked="handleRoamingParameterChange('showInfo', $event)"
            ></mapgis-ui-switch-panel>
          </a-col>
        </a-row>
      </mapgis-ui-setting-form>
      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" @click="handleExecuteRoaming"> {{ playTitle }} </a-button>
        <a-button type="primary" @click="handleStopRoaming" :disabled="!isStartRoaming"> 停止 </a-button>
      </mapgis-ui-setting-footer>
    </div>
    <a-upload accept=".json" :before-upload="onBeforePathUpload" :showUploadList="false">
      <span v-show="false" ref="uploadPathRoamingFileRef"></span>
    </a-upload>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { scenePathRoamingProps, scenePathRoamingEmits } from './types'
import { useScenePathRoaming } from './use-scene-path-roaming'

defineOptions({
  name: 'Mapgis3dScenePathRoaming'
})

const props = defineProps(scenePathRoamingProps)
const emit = defineEmits(scenePathRoamingEmits)

const ns = useNamespace('3d-scene-path-roaming')

const {
  paths,
  models,
  basePathInfo,
  toolbarCommands,
  showPathList,
  showPathEdit,
  showRoamingEdit,
  pathCoordinates,
  playTitle,
  currentEditRoamingBaseInfo,
  currentEditRoamingParameters,
  isStartRoaming,
  pagination,
  uploadPathRoamingFileRef,
  emptyImage,
  handleCommandClick,
  handlePickPathCoordinate,
  handlePathRoamingClick,
  handlePathCoordinateClick,
  handlePathSettingClick,
  handlePathDeleteClick,
  addPath,
  handleReturnPathList,
  handlePathPositionEditClick,
  handlePathPositionDeleteClick,
  handlePathPositionEditSaveClick,
  handlePathPositionEditCloseClick,
  handleAddPathCancel,
  handleAddPathOk,
  handleAnimationTypeChange,
  handleModelChange,
  onBeforePathUpload,
  handleExecuteRoaming,
  handleStopRoaming,
  handleRoamingParameterChange,
  getPaths,
  clearState,
  clear
} = useScenePathRoaming(props, emit)

defineExpose({
  getPaths,
  clearState,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
