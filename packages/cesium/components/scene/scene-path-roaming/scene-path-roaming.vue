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
              <a-flex justify="space-between" align="center" gap="small">
                <template v-for="command in toolbarCommands" :key="command.id">
                  <mapgis-ui-icon-identity
                    :title="command.label"
                    :class="[ns.e('toolbar'), ns.em('toolbar', 'icon')]"
                    :icon="command.icon"
                    :width="16"
                    :height="16"
                    @click="handleCommandClick(command.action)"
                  />
                </template>
              </a-flex>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item :key="item.id" :class="ns.e('item')">
            <div :class="ns.em('item', 'name')">
              <a-flex gap="small" align="center">
                <span @click="onPathRoamingEdit(item)">
                  {{ item.baseInfo.name }}
                </span>
                <mapgis-ui-icon-identity
                  :title="item.path.join()"
                  :class="[ns.e('operation'), ns.em('item', 'icon')]"
                  icon="mapgis-info"
                  :width="16"
                  :height="16"
                >
                </mapgis-ui-icon-identity>
              </a-flex>
            </div>

            <a-flex gap="small">
              <mapgis-ui-icon-identity
                title="编辑"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-bianji1"
                :width="16"
                :height="16"
                @click="handlePathEditClick(item)"
              >
              </mapgis-ui-icon-identity>
              <a-popconfirm
                title="确定删除该路径吗?"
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
                >
                </mapgis-ui-icon-identity>
              </a-popconfirm>
            </a-flex>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')">
        <a-button @click="addPath()" type="primary" block>添加路线</a-button>
      </div>
    </div>
    <div v-if="showAddPath">
      <mapgis-ui-group-tab title="基本信息" :hasLeftMargin="false" :class="ns.m('base')" @click="handleReturnPathList">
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
            :class="[ns.e('operation'), ns.em('operation', 'pick')]"
            @click="pickRoamingCoordinate"
            type="mapgis-crosshair"
          />
        </template>
      </mapgis-ui-group-tab>
      <a-table
        :columns="basePathInfo.tableColumns"
        :data-source="basePathInfo.coordinate"
        :pagination="pagination"
        size="small"
      >
        <template #bodyCell="{ text, record, column }">
          <template v-if="column.dataIndex === 'x'">
            <span v-if="!record.editable">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].x"></a-input>
          </template>
          <template v-if="column.dataIndex === 'y'">
            <span v-if="!record.editable">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].y"></a-input>
          </template>
          <template v-if="column.dataIndex === 'z'">
            <span v-if="!record.editable">{{ text }}</span>
            <a-input v-else size="small" v-model:value="basePathInfo.editCoordinates[record.id].z"></a-input>
          </template>
          <template v-if="column.dataIndex === 'operation'">
            <a-flex v-if="!record.editable" gap="small">
              <mapgis-ui-icon-identity
                title="编辑"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-bianji1"
                :width="16"
                :height="16"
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
                  :class="[ns.e('operation'), ns.em('item', 'icon')]"
                  icon="mapgis-delete"
                  :width="16"
                  :height="16"
                >
                </mapgis-ui-icon-identity>
              </a-popconfirm>
            </a-flex>
            <a-flex v-else gap="small">
              <mapgis-ui-icon-identity
                title="保存"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-save"
                :width="16"
                :height="16"
                @click="handlePathPositionEditSaveClick(record)"
              >
              </mapgis-ui-icon-identity>
              <mapgis-ui-icon-identity
                title="取消"
                :class="[ns.e('operation'), ns.em('item', 'icon')]"
                icon="mapgis-close"
                :width="16"
                :height="16"
                @click="handlePathPositionEditCloseClick(record)"
              >
              </mapgis-ui-icon-identity>
            </a-flex>
          </template>
        </template>
      </a-table>
      <mapgis-ui-setting-footer :divider="false">
        <a-button @click="onAddPathCancel"> 取消 </a-button>
        <a-button type="primary" @click="onAddPathOk" :disabled="basePathInfo.coordinate.length < 2"> 完成 </a-button>
      </mapgis-ui-setting-footer>
    </div>
    <div v-if="showEditPath">
      <mapgis-ui-group-tab
        :title="currentEditRoamingBaseInfo.name"
        :hasLeftMargin="false"
        :class="ns.m('base')"
        @click="handleReturnPathList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="移动速度">
          <a-input-number
            v-model:value="currentEditRoamingSetting.speed"
            :min="1"
            :disabled="isStartRoaming"
            addon-after="公里/小时"
          />
        </a-form-item>
        <a-form-item label="高程类型">
          <a-select
            v-model:value="currentEditRoamingSetting.elevationType"
            :disabled="isStartRoaming"
            placeholder="请选择漫游高程类型"
          >
            <a-select-option :value="'addition'">附加高程</a-select-option>
            <a-select-option :value="'absolute'">绝对高程</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="高程">
          <a-input-number
            v-model:value="currentEditRoamingSetting.exHeight"
            :min="0"
            :disabled="isStartRoaming"
            addon-after="米"
          />
        </a-form-item>
        <a-form-item label="视角">
          <a-select
            v-model:value="currentEditRoamingSetting.animationType"
            placeholder="请选择漫游视角"
            @change="onAnimationTypeChange"
          >
            <a-select-option :value="1">跟随</a-select-option>
            <a-select-option :value="2">锁定第一视角</a-select-option>
            <a-select-option :value="3">上帝视角</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item v-show="currentEditRoamingSetting.animationType !== 1" label="方位角">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[-180, 180]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingSetting.heading"
            addonAfter="°"
            @change="roamingSettingParamChange($event, 'heading')"
          />
        </a-form-item>
        <a-form-item v-show="currentEditRoamingSetting.animationType === 2" label="俯仰角">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[-180, 180]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingSetting.pitch"
            addonAfter="°"
            @change="roamingSettingParamChange($event, 'pitch')"
          />
        </a-form-item>
        <a-form-item label="距离" v-show="currentEditRoamingSetting.animationType === 3">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[1, 2000]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentEditRoamingSetting.range"
            addonAfter="米"
            @change="roamingSettingParamChange($event, 'range')"
          />
        </a-form-item>
        <a-form-item label="插值">
          <a-select
            v-model:value="currentEditRoamingSetting.interpolationAlgorithm"
            :disabled="isStartRoaming"
            placeholder="请选择漫游插值方式"
          >
            <a-select-option :value="'LagrangePolynomialApproximation'">拉格朗日插值</a-select-option>
            <a-select-option :value="'LinearApproximation'">线性近似</a-select-option>
            <a-select-option :value="'HermitePolynomialApproximation'">埃尔米特插值</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="模型">
          <a-select
            v-model:value="currentEditRoamingSetting.modelUrl"
            :options="models"
            :disabled="isStartRoaming"
            placeholder="请选择漫游模型"
            @change="onModelChange"
          ></a-select>
        </a-form-item>
        <div v-show="currentEditRoamingSetting.modelUrl">
          <a-form-item label="缩放比例">
            <a-input-number
              v-model:value="currentEditRoamingSetting.modelScale"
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
              v-model:value="currentEditRoamingSetting.modelHeading"
              addonAfter="°"
              @change="roamingSettingParamChange($event, 'modelHeading')"
            />
          </a-form-item>
          <a-form-item label="俯仰角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-180, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingSetting.modelPitch"
              addonAfter="°"
              @change="roamingSettingParamChange($event, 'modelPitch')"
            />
          </a-form-item>
          <a-form-item label="倾斜角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-90, 90]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingSetting.modelRoll"
              addonAfter="°"
              @change="roamingSettingParamChange($event, 'modelRoll')"
            />
          </a-form-item>
          <div v-show="currentEditRoamingSetting.animationType === 2">
            <mapgis-ui-group-tab title="模型偏移值"> </mapgis-ui-group-tab>
            <a-form-item label="向前">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingSetting.firstPersonCameraFocusOffset.offsetX"
                addonAfter="米"
                @change="roamingSettingParamChange($event, 'firstPersonCameraFocusOffset.offsetX')"
              />
            </a-form-item>
            <a-form-item label="向左">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingSetting.firstPersonCameraFocusOffset.offsetY"
                addonAfter="米"
                @change="roamingSettingParamChange($event, 'firstPersonCameraFocusOffset.offsetY')"
              />
            </a-form-item>
            <a-form-item label="向上">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :range="[-2000, 2000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentEditRoamingSetting.firstPersonCameraFocusOffset.offsetZ"
                addonAfter="米"
                @change="roamingSettingParamChange($event, 'firstPersonCameraFocusOffset.offsetZ')"
              />
            </a-form-item>
          </div>
          <mapgis-ui-group-tab title="模型平移值"> </mapgis-ui-group-tab>
          <a-form-item label="向前">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingSetting.modelOffset.offsetX"
              addonAfter="米"
              @change="roamingSettingParamChange($event, 'modelOffset.offsetX')"
            />
          </a-form-item>
          <a-form-item label="向左">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingSetting.modelOffset.offsetY"
              addonAfter="米"
              @change="roamingSettingParamChange($event, 'modelOffset.offsetY')"
            />
          </a-form-item>
          <a-form-item label="向上">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-2000, 2000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              v-model:value="currentEditRoamingSetting.modelOffset.offsetZ"
              addonAfter="米"
              @change="roamingSettingParamChange($event, 'modelOffset.offsetZ')"
            />
          </a-form-item>
        </div>
        <a-row>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingSetting.isLoop"
              size="small"
              label="循环"
              @update:checked="roamingSettingParamChange($event, 'isLoop')"
            ></mapgis-ui-switch-panel>
          </a-col>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingSetting.showPath"
              size="small"
              label="显示路径"
              @update:checked="roamingSettingParamChange($event, 'showPath')"
            ></mapgis-ui-switch-panel>
          </a-col>
        </a-row>
        <a-row>
          <a-col :span="12">
            <mapgis-ui-switch-panel
              v-model:checked="currentEditRoamingSetting.showInfo"
              size="small"
              label="显示提示信息"
              @update:checked="roamingSettingParamChange($event, 'showInfo')"
            ></mapgis-ui-switch-panel>
          </a-col>
        </a-row>
      </mapgis-ui-setting-form>

      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" @click="onExecuteRoaming"> {{ playTitle }} </a-button>
        <a-button type="primary" @click="onStopRoaming" :disabled="!isStartRoaming"> 停止 </a-button>
      </mapgis-ui-setting-footer>
    </div>
    <a-upload accept=".json" :before-upload="beforeImageUpload" :showUploadList="false">
      <span v-show="false" ref="uploadRoamingFileRef"></span>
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
  basePathInfo,
  paths,
  models,
  toolbarCommands,
  showPathList,
  showAddPath,
  showEditPath,
  playTitle,
  currentEditRoamingBaseInfo,
  currentEditRoamingSetting,
  isStartRoaming,
  pagination,
  uploadRoamingFileRef,
  emptyImage,
  handleCommandClick,
  addPath,
  onPathRoamingEdit,
  handleReturnPathList,
  pickRoamingCoordinate,
  handlePathEditClick,
  handlePathDeleteClick,
  handlePathPositionEditClick,
  handlePathPositionDeleteClick,
  handlePathPositionEditSaveClick,
  handlePathPositionEditCloseClick,
  onAddPathCancel,
  onAddPathOk,
  onModelChange,
  onExecuteRoaming,
  onStopRoaming,
  roamingSettingParamChange,
  onAnimationTypeChange,
  beforeImageUpload,
  getPaths,
  clear
} = useScenePathRoaming(props, emit)

defineExpose({
  getPaths,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
