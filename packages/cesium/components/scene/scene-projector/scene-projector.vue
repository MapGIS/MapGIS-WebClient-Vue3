<template>
  <div :class="[ns.b()]">
    <a-row>
      <a-col :span="20">
        <a-select
          v-model:value="currentSelectedLayerId"
          style="width: 100%"
          placeholder="请选择投放图层"
          :disabled="parametersVisible"
          :field-names="{ label: 'name', value: 'id' }"
          :open="showSelectOptions"
          :options="projectors"
          :dropdownStyle="hideSelectOptions ? { height: 0, padding: 0 } : {}"
          @select="onSelectOptionsChange"
          @click.native="showSelectOptionsChange"
        >
          <template v-if="showAddLayerModal" #dropdownRender="{}">
            <a-space>
              <a-flex justify="space-between" align="center" vertical="column" gap="small">
                <a-input
                  v-model:value="layerEditName"
                  size="small"
                  placeholder="请输入图层名"
                  allow-clear
                  @click.stop=""
                />
                <a-flex justify="flex-end" align="center" gap="small" style="width: 100%">
                  <a-button size="small" @click="onEditLayerOk" type="primary">确认</a-button>
                  <a-button size="small" @click="onEditLayerCancel($event, true)">取消</a-button>
                </a-flex>
              </a-flex>
            </a-space>
          </template>
          <template v-if="!showAddLayerModal" #option="{ id, name }">
            <a-flex v-if="editLayerId !== id" justify="space-between" align="center">
              <span>{{ name }}</span>
              <a-flex>
                <mapgis-ui-icon-identity
                  title="编辑"
                  :class="[ns.e('operation'), ns.em('operation', 'edit')]"
                  icon="mapgis-bianji"
                  :width="16"
                  :height="16"
                  @click.stop="editLayer(id)"
                >
                </mapgis-ui-icon-identity>
                <a-popconfirm placement="top" ok-text="确认" cancel-text="取消" @confirm="deleteLayer(id)">
                  <template #title>
                    <p>您确认要删除当前图层吗？</p>
                  </template>
                  <mapgis-ui-icon-identity
                    title="编辑"
                    :class="[ns.e('operation'), ns.em('operation', 'delete')]"
                    icon="mapgis-shanchu"
                    :width="16"
                    :height="16"
                    @click.stop=""
                  >
                  </mapgis-ui-icon-identity>
                </a-popconfirm>
              </a-flex>
            </a-flex>
            <a-flex v-else justify="space-between" align="center" vertical="column" gap="small">
              <a-input
                v-model:value="layerEditName"
                size="small"
                placeholder="请输入图层名"
                allow-clear
                @click.stop=""
              />
              <a-flex justify="flex-end" align="center" gap="small" style="width: 100%">
                <a-button size="small" @click="onEditLayerOk" type="primary">确认</a-button>
                <a-button size="small" @click="onEditLayerCancel">取消</a-button>
              </a-flex>
            </a-flex>
          </template>
        </a-select>
      </a-col>
      <a-col :span="4" :class="ns.e('layer-add-icon')">
        <a-tooltip placement="top" title="添加图层" :disabled="parametersVisible">
          <mapgis-ui-iconfont
            :class="[ns.e('operation'), ns.em('operation', parametersVisible ? 'add-disabled' : 'add')]"
            @click="addLayer"
            type="mapgis-plus-circle"
          />
        </a-tooltip>
      </a-col>
    </a-row>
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
            <span> 选择上方投放图层 <br />或点击新建投放视频按钮在地图上单击添加 </span>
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
            <a-popconfirm ok-text="确定" cancel-text="取消" @confirm="onPutProjector(item)">
              <template #title>所选数目已超出可投放数,是否继续?</template>
              <template #description>{{ showMaximumConfirmContent }}</template>
              <mapgis-ui-icon-identity
                v-if="showMaximumConfirm(item)"
                :title="item.isProjected ? `取消投放` : `投放`"
                :class="[item.isProjected && ns.em('item', 'visible')]"
                icon="mapgis-shexiangji"
                :width="16"
                :height="16"
              ></mapgis-ui-icon-identity>
            </a-popconfirm>
            <mapgis-ui-icon-identity
              v-if="!showMaximumConfirm(item)"
              :title="item.isProjected ? `取消投放` : `投放`"
              :class="[item.isProjected && ns.em('item', 'visible')]"
              icon="mapgis-shexiangji"
              :width="16"
              :height="16"
              @click="onPutProjector(item)"
            ></mapgis-ui-icon-identity>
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
              title="确定删除该投放视频吗?"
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
        <a-dropdown>
          <template #overlay>
            <a-menu @click="handleProjectorOperationClick">
              <a-menu-item key="visible" :disabled="!isSelectedProjectorValid">投放</a-menu-item>
              <a-menu-item key="invisible" :disabled="!isSelectedProjectorValid">取消投放</a-menu-item>
            </a-menu>
          </template>
          <a-button>
            投放选项
            <mapgis-ui-iconfont type="mapgis-down" />
          </a-button>
        </a-dropdown>
        <a-popconfirm
          title="确定删除所选择的投放视频吗?"
          :disabled="!isSelectedProjectorValid"
          ok-text="确定"
          cancel-text="取消"
          @confirm="handleBatchProjectorDeleteClick"
        >
          <a-button danger :disabled="!isSelectedProjectorValid">删除</a-button>
        </a-popconfirm>
      </div>
      <div :class="ns.e('footer')" v-show="!batchOperation">
        <a-button
          :disabled="!currentSelectedLayerId"
          @click="addProjectorData('Add')"
          type="primary"
          style="width: 100%"
          >新建投放视频</a-button
        >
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
          <a-input v-model:value="currentProjectorData.name" placeholder="请输入投放视频名称" />
        </a-form-item>
        <a-form-item label="描述">
          <a-input v-model:value="currentProjectorData.description" placeholder="请输入投放视频描述" />
        </a-form-item>
        <a-form-item label="数据类型">
          <a-select v-model:value="currentProjectorData.projectorType" placeholder="请选择投放数据类型">
            <a-select-option :value="'video'">视频</a-select-option>
            <a-select-option :value="'image'">图片</a-select-option>
          </a-select>
        </a-form-item>
        <div v-if="currentProjectorData.projectorType === 'video'">
          <a-form-item label="协议类型">
            <a-select
              v-model:value="currentProjectorData.videoSource.protocol"
              placeholder="请选择视频协议类型"
              @change="videoProtocolOnChange"
            >
              <a-select-option :value="'m3u8'">m3u8</a-select-option>
              <a-select-option :value="'mp4'">mp4</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item :wrapperCol="{ span: 24 }">
            <div style="text-align: left; padding-bottom: 4px">服务地址</div>
            <a-textarea
              :rows="2"
              v-model:value="currentProjectorData.videoSource.videoUrl"
              placeholder="请输入投放视频地址"
              @change="videoUrlOnChange"
            />
          </a-form-item>
        </div>
        <div v-if="currentProjectorData.projectorType === 'image'">
          <a-form-item :wrapperCol="{ span: 24 }">
            <div style="text-align: left; padding-bottom: 4px">图片地址</div>
            <a-flex justify="space-between" align="center" gap="small">
              <a-textarea
                :rows="2"
                v-model:value="currentProjectorData.image"
                placeholder="请输入投放图片地址"
                :disabled="disabledImageUrlInput"
                @change="projectorParamasChange(currentProjectorData.image, 'source')"
              />
              <slot name="imageUpload" :updateImageUrl="updateImageUrl">
                <a-upload accept=".png,.jpg,.jpeg" :before-upload="beforeImageUpload" :showUploadList="false">
                  <mapgis-ui-iconfont :class="[ns.e('operation'), ns.em('operation', 'upload')]" type="mapgis-upload" />
                </a-upload>
              </slot>
            </a-flex>
          </a-form-item>
        </div>
        <a-form-item :wrapperCol="{ span: 24 }">
          <div style="text-align: left; padding-bottom: 4px">数据预览</div>
          <div v-show="currentProjectorData.projectorType === 'video' && isFullVideoUrl && !showPreviewDataEmptyImage">
            <div
              :id="previewContainer.videoContainerId"
              :width="previewContainer.width"
              :height="previewContainer.height"
            ></div>
          </div>
          <img
            v-show="currentProjectorData.projectorType === 'image' && !showPreviewDataEmptyImage"
            :src="currentProjectorData.image"
            :width="previewContainer.width"
            :height="previewContainer.height"
          />
          <a-empty :image="emptyImage" v-show="showPreviewDataEmptyImage" :class="[ns.em('empty', 'image')]">
            <template #description>
              <span> 选择上方设置预览数据源 </span>
            </template>
          </a-empty>
        </a-form-item>
        <a-form-item label="投放方式">
          <a-select
            v-model:value="currentProjectorData.renderType"
            placeholder="请选择投放方式"
            :disabled="isEditMode"
            @change="handleRenderTypeChange"
          >
            <a-select-option :value="0">输入摄像头参数</a-select-option>
            <a-select-option :value="1">绘制投放面</a-select-option>
          </a-select>
        </a-form-item>
        <div v-if="currentProjectorData.renderType === 0">
          <a-form-item label="渲染通道">
            <a-select
              v-model:value="currentProjectorData.pass"
              placeholder="请选择渲染通道"
              @change="projectorParamasChange($event, 'pass')"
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
              @click="pickCameraParams('cameraPosition')"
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
              v-model:value="currentProjectorData.cameraPosition.x"
              @change="onCameraPositionChange"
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
              v-model:value="currentProjectorData.cameraPosition.y"
              @change="onCameraPositionChange"
            />
          </a-form-item>
          <a-form-item label="高度">
            <mapgis-ui-input-number-panel
              size="medium"
              :rangeShow="false"
              :range="[0, 20000000]"
              :labelCol="{ span: 0 }"
              :wrapperCol="{ span: 24 }"
              :step="0.1"
              v-model:value="currentProjectorData.cameraPosition.z"
              @change="onCameraPositionChange"
            />
          </a-form-item>
          <a-form-item label="鼠标拾取摄像头朝向" :labelCol="{ span: 14 }">
            <mapgis-ui-iconfont
              :class="[ns.e('operation'), ns.em('operation', 'pick')]"
              @click="pickCameraParams('orientation')"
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
              v-model:value="currentProjectorData.orientation.heading"
              @change="projectorParamasChange($event, 'heading', true)"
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
              v-model:value="currentProjectorData.orientation.pitch"
              @change="projectorParamasChange($event, 'pitch', true)"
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
              v-model:value="currentProjectorData.orientation.roll"
              @change="projectorParamasChange($event, 'roll', true)"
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
              v-model:value="currentProjectorData.horizontAngle"
              @change="projectorParamasChange($event, 'horizontAngle', true)"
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
              v-model:value="currentProjectorData.verticalAngle"
              @change="projectorParamasChange($event, 'verticalAngle', true)"
            />
          </a-form-item>
          <a-form-item label="显示锥体线">
            <a-switch
              v-model:checked="currentProjectorData.hintLineVisible"
              size="small"
              @change="projectorParamasChange($event, 'showLine')"
            >
            </a-switch>
          </a-form-item>
        </div>
        <div v-if="currentProjectorData.renderType === 1">
          <a-form-item label="绘制区域">
            <a-tooltip placement="top" title="绘制矩形">
              <mapgis-ui-iconfont
                :class="[ns.e('operation'), ns.em('operation', 'draw-rectangle')]"
                @click="drawElement('rectangle')"
                type="mapgis-huizhijuxing"
              />
            </a-tooltip>
            <a-tooltip placement="top" title="绘制多边形">
              <mapgis-ui-iconfont
                :class="[ns.e('operation'), ns.em('operation', 'draw-polygon')]"
                @click="drawElement('polygon')"
                type="mapgis-draw-polygon"
              />
            </a-tooltip>
          </a-form-item>
          <a-form-item label="高度设置">
            <a-select v-model:value="currentProjectorData.heightReference" placeholder="请选择绘制区域的高度设置">
              <a-select-option :value="0" title="使用边界点的高度,仅在绘制区域选择为多边形时生效"
                >使用边界点的高度,仅在绘制区域选择为多边形时生效</a-select-option
              >
              <a-select-option :value="1" title="忽略边界点的高度,使用指定的高度"
                >忽略边界点的高度,使用指定的高度</a-select-option
              >
              <a-select-option :value="2" title="贴场景">贴场景</a-select-option>
            </a-select>
          </a-form-item>
          <a-form-item v-if="currentProjectorData.heightReference === 1" label="离地高度">
            <a-input-number v-model:value="currentProjectorData.offsetHeight" addon-after="米" :min="0" :step="10" />
          </a-form-item>
        </div>
      </mapgis-ui-setting-form>
      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" @click="addProjector">确定</a-button>
        <a-button @click="handleReturnProjectorList">取消</a-button>
      </mapgis-ui-setting-footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneProjectorProps, sceneProjectorEmits } from './types'
import { useSceneProjector } from './use-scene-projector'

defineOptions({
  name: 'Mapgis3dSceneProjector'
})

const props = defineProps(sceneProjectorProps)
const emit = defineEmits(sceneProjectorEmits)

const ns = useNamespace('3d-scene-projector')

const {
  projectors,
  currentSelectedLayerId,
  editLayerId,
  layerEditName,
  showSelectOptions,
  hideSelectOptions,
  batchOperation,
  currentSelectedLayerProjectorList,
  parametersVisible,
  isEditMode,
  isSelectedProjectorValid,
  isProjectorSelected,
  disabledImageUrlInput,
  isFullVideoUrl,
  showPreviewDataEmptyImage,
  currentProjectorData,
  previewContainer,
  allSelect,
  showMaximumConfirm,
  showMaximumConfirmContent,
  showAddLayerModal,
  pagination,
  emptyImage,
  getProjectors,
  getCurrentSelectedLayerId,
  editLayer,
  deleteLayer,
  showSelectOptionsChange,
  onSelectOptionsChange,
  onEditLayerOk,
  onEditLayerCancel,
  addLayer,
  handleBatchOperationChange,
  handleAllSelectChange,
  handleProjectorOperationClick,
  handleBatchProjectorDeleteClick,
  onPutProjector,
  handleProjectorSettingClick,
  handleProjectorDeleteClick,
  handleProjectorLocationClick,
  handleProjectorSelectChange,
  addProjectorData,
  addProjector,
  handleReturnProjectorList,
  handleRenderTypeChange,
  pickCameraParams,
  beforeImageUpload,
  updateImageUrl,
  videoUrlOnChange,
  videoProtocolOnChange,
  projectorParamasChange,
  onCameraPositionChange,
  drawElement,
  clear
} = useSceneProjector(props, emit)

defineExpose({
  getProjectors,
  getCurrentSelectedLayerId,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
