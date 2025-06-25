<template>
  <div :class="[ns.b()]">
    <a-select
      v-model:value="currentSelectedLayerId"
      style="width: 100%"
      placeholder="请选择投放图层"
      :disabled="parametersVisible"
      :field-names="{ label: 'name', value: 'id' }"
      :options="projectors"
    >
      <template #dropdownRender="{ menuNode: menu }">
        <v-nodes :vnodes="menu" />
        <a-divider style="margin: 4px 0" />
        <a-flex>
          <a-input ref="newLayerNameInputRef" v-model:value="newLayerName" placeholder="请输入图层名称" />
          <a-button @click="addLayer" style="margin-left: 8px">
            <template #icon>
              <mapgis-ui-iconfont type="mapgis-plus" class="anticon" />
            </template>
            添加图层
          </a-button>
        </a-flex>
      </template>
      <template #option="{ id, name }">
        <a-flex v-if="editLayerId !== id" justify="space-between" align="center" :class="[ns.e('layer')]">
          <span :title="name" :class="[ns.em('layer', 'name')]">{{ name }}</span>
          <a-flex>
            <mapgis-ui-icon-identity
              title="编辑"
              :class="[ns.e('operation'), ns.em('operation', 'edit')]"
              icon="mapgis-bianji"
              :width="13"
              :height="13"
              @click.stop="editLayer(id)"
            >
            </mapgis-ui-icon-identity>
            <a-popconfirm
              placement="top"
              ok-text="确认"
              cancel-text="取消"
              @confirm="deleteLayer(id)"
              :overlayStyle="{ zIndex: 1070 }"
            >
              <template #title>
                <p>您确认要删除当前图层吗？</p>
              </template>
              <mapgis-ui-icon-identity
                title="删除"
                :class="[ns.e('operation'), ns.em('operation', 'delete')]"
                icon="mapgis-shanchu"
                :width="13"
                :height="13"
                @click.stop
              >
              </mapgis-ui-icon-identity>
            </a-popconfirm>
          </a-flex>
        </a-flex>
        <a-flex v-else justify="space-between" align="center" :vertical="false" gap="small">
          <a-input v-model:value="editLayerName" placeholder="请输入图层名" @mousedown.stop @click.stop />
          <a-button size="small" type="primary" @click="handleEditLayerOk">确认</a-button>
          <a-button size="small" @click="handleEditLayerCancel">取消</a-button>
        </a-flex>
      </template>
    </a-select>
    <div v-show="!parametersVisible">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="pagination"
        :data-source="currentSelectedLayerProjectorList"
        :class="[currentSelectedLayerProjectorList.length === 0 && ns.e('empty')]"
      >
        <a-empty
          :image="emptyImage"
          v-if="currentSelectedLayerProjectorList.length === 0"
          :class="[ns.em('empty', 'image')]"
        >
          <template #description>
            <span>
              选择上方投放图层 <br />
              点击《添加场景投放》按钮进行添加
            </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab title="投放列表">
            <template #handle>
              <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange"> 批量操作 </a-checkbox>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item key="item.id" :class="ns.e('item')">
            <a-popconfirm ok-text="确定" cancel-text="取消" @confirm="handleProjectorIconClick(item)">
              <template #title>处于投放状态的数量已超出限制，是否继续？</template>
              <template #description>
                <div v-html="showMaximumConfirmContent"></div>
              </template>
              <mapgis-ui-icon-identity
                v-if="singleShowMaximumConfirm(item)"
                :title="item.isProjected ? `取消投放` : `投放`"
                :class="[item.isProjected && ns.em('item', 'visible')]"
                icon="mapgis-shexiangji"
                :width="16"
                :height="16"
              >
              </mapgis-ui-icon-identity>
            </a-popconfirm>
            <mapgis-ui-icon-identity
              v-if="!singleShowMaximumConfirm(item)"
              :title="item.isProjected ? `取消投放` : `投放`"
              :class="[item.isProjected && ns.em('item', 'visible')]"
              icon="mapgis-shexiangji"
              :width="16"
              :height="16"
              @click="handleProjectorIconClick(item)"
            >
            </mapgis-ui-icon-identity>
            <span :class="ns.em('item', 'name')">{{ item.name }}</span>
            <mapgis-ui-icon-identity
              title="配置"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-setting"
              :width="16"
              :height="16"
              @click="handleProjectorSettingClick(item)"
            >
            </mapgis-ui-icon-identity>
            <a-popconfirm
              title="确定删除该场景投放吗?"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleProjectorDeleteClick(item)"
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
            <mapgis-ui-icon-identity
              title="定位"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-target-lock"
              :width="16"
              :height="16"
              @click="handleProjectorLocationClick(item)"
            >
            </mapgis-ui-icon-identity>
            <a-checkbox
              :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
              :checked="isProjectorSelected(item)"
              @change="handleProjectorSelectChange(item, $event)"
            >
            </a-checkbox>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')" v-show="batchOperation">
        <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
        <a-popconfirm
          title="确定删除所选择的场景投放吗?"
          :disabled="!isSelectedProjectorValid"
          ok-text="确定"
          cancel-text="取消"
          @confirm="handleBatchProjectorDeleteClick"
        >
          <a-button danger :disabled="!isSelectedProjectorValid">删除</a-button>
        </a-popconfirm>
        <a-dropdown>
          <template #overlay>
            <a-menu>
              <a-popconfirm ok-text="确定" cancel-text="取消" @confirm="handleMoreOperationClick({ key: 'projected' })">
                <template #title>所选处于投放状态的数量已超出限制，是否继续？</template>
                <template #description>
                  <div v-html="showMaximumConfirmContent"></div>
                </template>
                <a-menu-item key="projected" v-if="multiShowMaximumConfirm" :disabled="!isSelectedProjectorValid">
                  投放
                </a-menu-item>
              </a-popconfirm>
              <a-menu-item
                key="projected"
                v-if="!multiShowMaximumConfirm"
                :disabled="!isSelectedProjectorValid"
                @click="handleMoreOperationClick({ key: 'projected' })"
              >
                投放
              </a-menu-item>
              <a-menu-item
                key="nonprojected"
                :disabled="!isSelectedProjectorValid"
                @click="handleMoreOperationClick({ key: 'nonprojected' })"
              >
                取消投放
              </a-menu-item>
            </a-menu>
          </template>
          <a-button>
            更多
            <mapgis-ui-iconfont type="mapgis-down" />
          </a-button>
        </a-dropdown>
      </div>
      <div :class="ns.e('footer')" v-show="!batchOperation">
        <a-button :disabled="!currentSelectedLayerId" @click="addProjector" type="primary" style="width: 100%">
          添加场景投放
        </a-button>
      </div>
    </div>
    <div v-if="parametersVisible">
      <mapgis-ui-group-tab
        title="投放列表"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnProjectorList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="名称">
          <a-input v-model:value="currentProjector.name" placeholder="请输入投放名称" />
        </a-form-item>
        <a-form-item label="描述">
          <a-input v-model:value="currentProjector.description" placeholder="请输入投放描述" />
        </a-form-item>
        <a-form-item label="数据类型">
          <a-select v-model:value="currentProjector.projectorType" placeholder="请选择投放数据类型">
            <a-select-option :value="'video'">视频</a-select-option>
            <a-select-option :value="'image'">图片</a-select-option>
          </a-select>
        </a-form-item>
        <div v-if="currentProjector.projectorType === 'video'">
          <a-form-item label="协议类型">
            <a-select
              v-model:value="currentProjector.videoSource.protocol"
              placeholder="请选择视频协议类型"
              @change="handleVideoProtocolChange"
            >
              <a-select-option :value="'m3u8'">m3u8</a-select-option>
              <a-select-option :value="'mp4'">mp4</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item :wrapperCol="{ span: 24 }">
            <div style="text-align: left; padding-bottom: 4px">视频地址</div>
            <a-textarea
              :rows="2"
              v-model:value="currentProjector.videoSource.videoUrl"
              placeholder="请输入视频地址"
              @change="handleVideoUrlChange"
            />
          </a-form-item>
        </div>
        <div v-if="currentProjector.projectorType === 'image'">
          <a-form-item :wrapperCol="{ span: 24 }">
            <div style="text-align: left; padding-bottom: 4px">图片地址</div>
            <a-flex justify="space-between" align="center" gap="small">
              <a-textarea
                :rows="2"
                v-model:value="currentProjector.image"
                placeholder="请输入图片地址"
                :disabled="disabledImageUrlInput"
                @change="handleProjectorParameterChange('source', currentProjector.image)"
              />
              <slot name="imageUpload" :onUpdateImageUrl="onUpdateImageUrl">
                <a-upload accept=".png,.jpg,.jpeg" :before-upload="onBeforeImageUpload" :showUploadList="false">
                  <mapgis-ui-iconfont :class="[ns.em('operation', 'upload')]" type="mapgis-upload" />
                </a-upload>
              </slot>
            </a-flex>
          </a-form-item>
        </div>
        <a-form-item :wrapperCol="{ span: 24 }">
          <div style="text-align: left; padding-bottom: 4px">数据预览</div>
          <div v-show="currentProjector.projectorType === 'video' && isFullVideoUrl && !showPreviewDataEmptyImage">
            <div
              :id="previewContainer.videoContainerId"
              :width="previewContainer.width"
              :height="previewContainer.height"
            ></div>
          </div>
          <img
            v-show="currentProjector.projectorType === 'image' && !showPreviewDataEmptyImage"
            :src="currentProjector.image"
            :width="previewContainer.width"
            :height="previewContainer.height"
          />
          <a-empty :image="emptyImage" v-show="showPreviewDataEmptyImage" :class="[ns.em('empty', 'image')]">
            <template #description> </template>
          </a-empty>
        </a-form-item>
        <a-form-item label="投放方式">
          <a-select
            v-model:value="currentProjector.renderType"
            placeholder="请选择投放方式"
            :disabled="isEditMode"
            @change="handleRenderTypeChange"
          >
            <a-select-option :value="0">输入摄像头参数</a-select-option>
            <a-select-option :value="1">绘制投放面</a-select-option>
          </a-select>
        </a-form-item>
        <div v-if="currentProjector.renderType === 0">
          <a-form-item label="渲染通道">
            <a-select
              v-model:value="currentProjector.pass"
              placeholder="请选择渲染通道"
              @change="handleProjectorParameterChange('pass', $event)"
            >
              <a-select-option :value="11">默认通道</a-select-option>
              <a-select-option :value="13">地球渲染后</a-select-option>
              <a-select-option :value="14">瓦片渲染后</a-select-option>
              <a-select-option :value="15">瓦片覆盖物渲染后</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item label="鼠标拾取摄像头位置" :labelCol="{ span: 14 }">
            <mapgis-ui-iconfont
              :class="[ns.e('operation'), ns.em('operation', 'pick')]"
              @click="handlePickCameraParams('cameraPosition')"
              type="mapgis-target-lock"
            />
          </a-form-item>
          <a-form-item label="经度">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-180, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.cameraPosition.x"
              @change="handleCameraPositionChange"
            />
          </a-form-item>
          <a-form-item label="纬度">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-90, 90]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.cameraPosition.y"
              @change="handleCameraPositionChange"
            />
          </a-form-item>
          <a-form-item label="高度">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[0, 10000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.cameraPosition.z"
              @change="handleCameraPositionChange"
            />
          </a-form-item>
          <a-form-item label="鼠标拾取摄像头朝向" :labelCol="{ span: 14 }">
            <mapgis-ui-iconfont
              :class="[ns.e('operation'), ns.em('operation', 'pick')]"
              @click="handlePickCameraParams('orientation')"
              type="mapgis-target-lock"
            />
          </a-form-item>
          <a-form-item label="方位角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[0, 360]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.orientation.heading"
              @change="handleProjectorParameterChange('heading', $event, true)"
            />
          </a-form-item>
          <a-form-item label="俯仰角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-90, 90]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.orientation.pitch"
              @change="handleProjectorParameterChange('pitch', $event, true)"
            />
          </a-form-item>
          <a-form-item label="翻滚角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[-90, 90]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.orientation.roll"
              @change="handleProjectorParameterChange('roll', $event, true)"
            />
          </a-form-item>
          <a-form-item label="摄像头视角"></a-form-item>
          <a-form-item label="水平视角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[0, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.horizontAngle"
              @change="handleProjectorParameterChange('horizontAngle', $event, true)"
            />
          </a-form-item>
          <a-form-item label="垂直视角">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[0, 180]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjector.verticalAngle"
              @change="handleProjectorParameterChange('verticalAngle', $event, true)"
            />
          </a-form-item>
          <a-form-item label="显示锥体线">
            <a-switch
              v-model:checked="currentProjector.showLine"
              size="small"
              @change="handleProjectorParameterChange('showLine', $event)"
            >
            </a-switch>
          </a-form-item>
        </div>
        <div v-if="currentProjector.renderType === 1">
          <a-form-item label="绘制区域">
            <a-tooltip placement="top" title="绘制矩形">
              <mapgis-ui-iconfont
                :class="[
                  ns.e('operation'),
                  ns.em('operation', 'draw'),
                  !isProjectorMediaResourceValid && ns.em('operation', 'disabled')
                ]"
                @click="isProjectorMediaResourceValid && handleDrawElement('rectangle')"
                type="mapgis-huizhijuxing"
              />
            </a-tooltip>
            <a-tooltip placement="top" title="绘制多边形">
              <mapgis-ui-iconfont
                :class="[
                  ns.e('operation'),
                  ns.em('operation', 'draw'),
                  !isProjectorMediaResourceValid && ns.em('operation', 'disabled')
                ]"
                @click="isProjectorMediaResourceValid && handleDrawElement('polygon')"
                type="mapgis-draw-polygon"
              />
            </a-tooltip>
          </a-form-item>
          <a-form-item label="高度设置">
            <a-select
              v-model:value="currentProjector.heightReference"
              placeholder="请选择绘制区域的高度设置"
              @change="handleProjectorHeightChange"
            >
              <a-select-option :value="0" title="使用边界点的高度,仅在绘制区域选择为多边形时生效">
                使用边界点的高度,仅在绘制区域选择为多边形时生效
              </a-select-option>
              <a-select-option :value="1" title="忽略边界点的高度,使用指定的高度">
                忽略边界点的高度,使用指定的高度
              </a-select-option>
              <a-select-option :value="2" title="贴场景">贴场景</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item v-if="currentProjector.heightReference === 1" label="离地高度">
            <a-input-number
              v-model:value="currentProjector.offsetHeight"
              addon-after="米"
              :min="0"
              :step="10"
              @change="handleProjectorHeightChange"
            />
          </a-form-item>
        </div>
      </mapgis-ui-setting-form>
      <mapgis-ui-setting-footer :divider="false">
        <a-popconfirm
          ok-text="设为投放"
          cancel-text="设为不投放"
          :description-style="{ whiteSpace: 'pre-wrap' }"
          @confirm="handleAddProjectorOk"
          @cancel="handleAddProjectorOk(false)"
        >
          <template #title>当前处于投放状态的数量已超出限制</template>
          <template #description>
            <div v-html="showMaximumConfirmContent"></div>
          </template>
          <a-button type="primary" v-if="addShowMaximumConfirm" :disabled="!isProjectorOkEnabled">确定</a-button>
        </a-popconfirm>
        <a-button
          type="primary"
          v-if="!addShowMaximumConfirm"
          @click="handleAddProjectorOk"
          :disabled="!isProjectorOkEnabled"
        >
          确定
        </a-button>
        <a-button @click="handleReturnProjectorList">取消</a-button>
      </mapgis-ui-setting-footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneProjectorProps, sceneProjectorEmits } from './types'
import { useSceneProjector } from './use-scene-projector'

defineOptions({
  name: 'Mapgis3dSceneProjector'
})

const props = defineProps(sceneProjectorProps)
const emit = defineEmits(sceneProjectorEmits)

const ns = useNamespace('3d-scene-projector')

const newLayerNameInputRef = ref()

const VNodes = defineComponent({
  props: {
    vnodes: {
      type: Object,
      required: true
    }
  },
  render() {
    return this.vnodes
  }
})

const {
  projectors,
  currentSelectedLayerId,
  newLayerName,
  editLayerId,
  editLayerName,
  batchOperation,
  disabledImageUrlInput,
  currentSelectedLayerProjectorList,
  parametersVisible,
  isEditMode,
  isSelectedProjectorValid,
  isProjectorSelected,
  isFullVideoUrl,
  isProjectorMediaResourceValid,
  isProjectorOkEnabled,
  showPreviewDataEmptyImage,
  currentProjector,
  previewContainer,
  allSelect,
  singleShowMaximumConfirm,
  multiShowMaximumConfirm,
  addShowMaximumConfirm,
  showMaximumConfirmContent,
  pagination,
  emptyImage,
  addLayer,
  editLayer,
  deleteLayer,
  handleEditLayerOk,
  handleEditLayerCancel,
  handleProjectorIconClick,
  handleProjectorSettingClick,
  handleProjectorDeleteClick,
  handleProjectorLocationClick,
  handleProjectorSelectChange,
  handleBatchOperationChange,
  handleAllSelectChange,
  handleBatchProjectorDeleteClick,
  handleMoreOperationClick,
  addProjector,
  handleReturnProjectorList,
  handleRenderTypeChange,
  handleAddProjectorOk,
  handlePickCameraParams,
  onBeforeImageUpload,
  onUpdateImageUrl,
  handleVideoUrlChange,
  handleVideoProtocolChange,
  handleProjectorParameterChange,
  handleCameraPositionChange,
  handleDrawElement,
  handleProjectorHeightChange,
  getProjectors,
  getCurrentSelectedLayerId,
  clearState,
  clear
} = useSceneProjector(props, emit, newLayerNameInputRef)

defineExpose({
  getProjectors,
  getCurrentSelectedLayerId,
  clearState,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
