<template>
  <div :class="[ns.b()]">
    <slot name="toolbar"></slot>
    <a-select
      v-model:value="currentSelectedViewpointGroupId"
      style="width: 100%"
      placeholder="请选择视点组"
      :disabled="parametersVisible"
      :field-names="{ label: 'viewGroupName', value: 'id' }"
      :options="viewpoints"
    >
      <template #dropdownRender="{ menuNode: menu }">
        <v-nodes :vnodes="menu" />
        <a-divider style="margin: 4px 0" />
        <a-flex>
          <a-input
            ref="newViewpointGroupNameInputRef"
            v-model:value="newViewpointGroupName"
            placeholder="请输入视点组名称"
          />
          <a-button @click="addViewpointGroup" style="margin-left: 8px">
            <template #icon>
              <mapgis-ui-iconfont type="mapgis-plus" class="anticon" />
            </template>
            添加视点组
          </a-button>
        </a-flex>
      </template>
      <template #option="{ id, viewGroupName }">
        <a-flex v-if="editViewpointGroupId !== id" justify="space-between" align="center" :class="[ns.e('view-group')]">
          <span :title="viewGroupName" :class="[ns.em('view-group', 'name')]">{{ viewGroupName }}</span>
          <a-flex>
            <mapgis-ui-icon-identity
              title="编辑"
              :class="[ns.e('operation'), ns.em('operation', 'edit')]"
              icon="mapgis-bianji"
              :width="13"
              :height="13"
              @click.stop="editViewpointGroup(id)"
            >
            </mapgis-ui-icon-identity>

            <a-popconfirm
              placement="top"
              ok-text="确认"
              cancel-text="取消"
              @confirm="deleteViewpointGroup(id)"
              :overlayStyle="{ zIndex: 1070 }"
            >
              <template #title>
                <p>您确认要删除当视点组吗？</p>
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
          <a-input v-model:value="editViewpointGroupName" placeholder="请输入图层名" @mousedown.stop @click.stop />
          <a-button size="small" type="primary" @click="handleEditViewpointGroupOk">确认</a-button>
          <a-button size="small" @click="handleEditViewpointGroupCancel">取消</a-button>
        </a-flex>
      </template>
    </a-select>
    <div v-show="!parametersVisible">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="pagination"
        :data-source="currentViewpointList"
        :class="[currentViewpointList.length === 0 && ns.e('empty')]"
      >
        <a-empty :image="emptyImage" v-if="currentViewpointList.length === 0" :class="[ns.em('empty', 'image')]">
          <template #description>
            <span>
              选择上方视点组 <br />
              点击《添加视点》按钮进行添加
            </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab title="视点列表">
            <template #handle>
              <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange"> 批量操作 </a-checkbox>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item :key="item.id" :class="ns.e('item')">
            <span :class="ns.em('item', 'name')">{{ item.name }}</span>
            <template v-for="command in viewpointCommands" :key="command.id">
              <template v-if="command.id === 'delete'">
                <a-popconfirm
                  title="确定删除该视点吗?"
                  ok-text="确定"
                  cancel-text="取消"
                  @confirm="handleCommandClick(command.action, item)"
                >
                  <mapgis-ui-icon-identity
                    :title="command.label"
                    :class="[ns.e('operation'), ns.em('item', 'icon')]"
                    :icon="command.icon"
                    :width="16"
                    :height="16"
                  >
                  </mapgis-ui-icon-identity>
                </a-popconfirm>
              </template>
              <template v-else>
                <mapgis-ui-icon-identity
                  :class="[ns.e('operation'), ns.em('item', 'icon')]"
                  :title="command.label"
                  :icon="command.icon"
                  :width="16"
                  :height="16"
                  @click="handleCommandClick(command.action, item)"
                ></mapgis-ui-icon-identity>
              </template>
            </template>
            <a-checkbox
              :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
              :checked="isViewpointSelected(item)"
              @change="handleViewpointSelectChange(item, $event)"
            >
            </a-checkbox>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')" v-show="batchOperation">
        <a-flex justify="space-between" align="center" gap="small">
          <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
          <a-popconfirm
            title="确定删除所选择的视点吗?"
            :disabled="!isSelectedViewpointValid"
            ok-text="确定"
            cancel-text="取消"
            @confirm="handleBatchViewpointDeleteClick"
          >
            <a-button danger :disabled="!isSelectedViewpointValid">删除</a-button>
          </a-popconfirm>
        </a-flex>
      </div>
      <div :class="ns.e('footer')" v-show="!batchOperation">
        <a-flex justify="space-between" align="center" gap="small">
          <a-button :disabled="!currentSelectedViewpointGroupId" @click="handleViewpointGroupFlyTo">飞行</a-button>
          <a-button
            :disabled="!currentSelectedViewpointGroupId"
            @click="addViewpoint"
            type="primary"
            style="width: 100%"
          >
            添加视点
          </a-button>
        </a-flex>
      </div>
    </div>
    <div v-if="parametersVisible">
      <mapgis-ui-group-tab
        title="视点列表"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnViewpointList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="名称">
          <a-input v-model:value="currentViewpoint.name" placeholder="请输入视点名称" />
        </a-form-item>
        <a-form-item label="飞行时间">
          <mapgis-ui-input-number-panel
            size="medium"
            :rangeShow="false"
            :range="[0, 100]"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            v-model:value="currentViewpoint.duration"
            addonAfter="秒"
          />
        </a-form-item>
        <a-form-item label="缩略图">
          <a-flex justify="space-between" align="center" gap="small">
            <a-image :src="currentViewpoint.image ? currentViewpoint.image : emptyImage()"></a-image>
            <a-flex vertical gap="small">
              <a-button @click="handleScreenshot">截图</a-button>
              <a-upload accept="image/*" :before-upload="onBeforeImageUpload" :showUploadList="false">
                <a-button>上传</a-button>
              </a-upload>
            </a-flex>
          </a-flex>
        </a-form-item>
        <a-form-item label="视角">
          <a-flex gap="small">
            <mapgis-ui-icon-identity
              title="更新视角信息"
              :class="[ns.e('operation'), ns.em('camera', 'icon')]"
              icon="mapgis-xiangji"
              :width="16"
              :height="16"
              @click="handleUpdateCameraView"
            >
            </mapgis-ui-icon-identity>
            <span>{{ currentCameraViewUpdate ? '视角信息已更新' : '视角信息已获取' }}</span>
          </a-flex>
        </a-form-item>
        <a-collapse ghost>
          <template #expandIcon="props">
            <mapgis-ui-iconfont v-if="props.isActive" type="mapgis-chevrons-up"></mapgis-ui-iconfont>
            <mapgis-ui-iconfont v-else type="mapgis-chevrons-down"></mapgis-ui-iconfont>
          </template>
          <a-collapse-panel header="展开视角详细参数">
            <a-form-item label="经度">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[0, 180]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.destination.x"
                addonAfter="°"
              />
            </a-form-item>
            <a-form-item label="纬度">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[-90, 90]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.destination.y"
                addonAfter="°"
              />
            </a-form-item>
            <a-form-item label="高度">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[0, 100000000]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.destination.z"
                addonAfter="°"
              />
            </a-form-item>
            <a-form-item label="方向角">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[0, 360]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.orientation.heading"
                addonAfter="°"
              />
            </a-form-item>
            <a-form-item label="俯视角">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[-90, 90]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.orientation.pitch"
                addonAfter="°"
              />
            </a-form-item>
            <a-form-item label="翻滚角">
              <mapgis-ui-input-number-panel
                size="medium"
                :rangeShow="false"
                :slider="false"
                :range="[0, 180]"
                :labelCol="{ span: 0 }"
                :wrapperCol="{ span: 24 }"
                v-model:value="currentViewpoint.orientation.roll"
                addonAfter="°"
              />
            </a-form-item>
          </a-collapse-panel>
        </a-collapse>
      </mapgis-ui-setting-form>
      <mapgis-ui-setting-footer :divider="false">
        <a-button type="primary" @click="handleAddViewpointOk"> 确定 </a-button>
        <a-button @click="handleReturnViewpointList">取消</a-button>
      </mapgis-ui-setting-footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineComponent, ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { sceneViewpointManagerProps, sceneViewpointManagerEmits } from './types'
import { useSceneViewpointManager } from './use-scene-viewpoint-manager'

defineOptions({
  name: 'Mapgis3dSceneViewpointManager'
})

const props = defineProps(sceneViewpointManagerProps)
const emit = defineEmits(sceneViewpointManagerEmits)

const ns = useNamespace('3d-scene-viewpoint-manager')

const newViewpointGroupNameInputRef = ref()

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
  currentSelectedViewpointGroupId,
  viewpoints,
  newViewpointGroupName,
  editViewpointGroupId,
  editViewpointGroupName,
  batchOperation,
  parametersVisible,
  currentViewpointList,
  allSelect,
  viewpointCommands,
  isViewpointSelected,
  isSelectedViewpointValid,
  currentViewpoint,
  currentCameraViewUpdate,
  pagination,
  emptyImage,
  addViewpointGroup,
  editViewpointGroup,
  deleteViewpointGroup,
  handleEditViewpointGroupOk,
  handleEditViewpointGroupCancel,
  handleBatchOperationChange,
  handleCommandClick,
  handleViewpointSelectChange,
  handleAllSelectChange,
  handleBatchViewpointDeleteClick,
  handleViewpointGroupFlyTo,
  addViewpoint,
  handleReturnViewpointList,
  handleScreenshot,
  onBeforeImageUpload,
  handleUpdateCameraView,
  handleAddViewpointOk,
  getViewpoints,
  clear
} = useSceneViewpointManager(props, emit, newViewpointGroupNameInputRef)

defineExpose({
  getViewpoints,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
