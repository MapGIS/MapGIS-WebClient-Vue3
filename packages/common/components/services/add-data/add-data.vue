<template>
  <div :class="[ns.b()]">
    <a-tabs v-model:activeKey="tab">
      <a-tab-pane v-for="{ key, label } in tabs" :key="key" :tab="label" />
    </a-tabs>
    <!-- 数据列表 -->
    <div v-show="tab === 'list'">
      <!-- 工具按钮插槽 -->
      <slot name="toolbar"></slot>
      <mapgis-add-data-list
        ref="dataListRef"
        :dataTypes="dataTypes"
        :dataList="dataList"
        @addCustomLayer="handleAddCustomLayer"
        @removeCustomLayer="handleRemoveCustomLayer"
      />
    </div>

    <!-- 添加服务 -->
    <mapgis-ui-setting-form
      v-show="tab === 'url'"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="服务类型">
        <a-select v-model:value="serviceParams.type">
          <a-select-option v-for="{ label, value } in serviceTypeOptions" :key="value" :value="value">
            {{ label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <mapgis-service-select
        v-if="showServiceSelect"
        :layerType="serviceParams.type"
        @change="getServiceInfo"
      ></mapgis-service-select>
      <template v-else>
        <a-form-item label="tokenKey">
          <a-input v-model:value="serviceParams.tokenKey" placeholder="请输入tokenKey" />
        </a-form-item>
        <a-form-item label="tokenValue">
          <a-input v-model:value="serviceParams.tokenValue" placeholder="请输入tokenValue" />
        </a-form-item>
        <a-form-item label="token携带位置">
          <a-radio-group v-model:value="serviceParams.tokenPosition">
            <a-radio :value="TokenAttachType.url">url</a-radio>
            <a-radio :value="TokenAttachType.header">headers</a-radio>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="服务地址">
          <a-input v-model:value="serviceParams.url" placeholder="请输入服务地址" />
        </a-form-item>
      </template>
      <a-form-item label="名称">
        <a-input v-model:value="serviceParams.title" placeholder="请输入服务名" />
      </a-form-item>
      <div :class="ns.e('footer')">
        <a-button @click="addService" type="primary" block>添加</a-button>
      </div>
    </mapgis-ui-setting-form>

    <!-- 添加文件 -->
    <mapgis-ui-setting-form
      v-show="tab === 'file'"
      layout="horizontal"
      itemLayout="grid"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item label="文件类型">
        <a-select v-model:value="fileParams.type">
          <a-select-option v-for="{ label, id } in fileItems" :key="id" :value="id">
            {{ label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <div v-if="showFileUploadParams">
        <a-form-item label="资源服务地址">
          <a-input v-model:value="resourceServerUrl" placeholder="请输入资源服务地址" />
        </a-form-item>
        <a-form-item label="tokenKey">
          <a-input v-model:value="fileParams.tokenKey" placeholder="请输入tokenKey" />
        </a-form-item>
        <a-form-item label="tokenValue">
          <a-input v-model:value="fileParams.tokenValue" placeholder="请输入tokenValue" />
        </a-form-item>
        <a-form-item label="token携带位置">
          <a-radio-group v-model:value="fileParams.tokenPosition">
            <a-radio :value="TokenAttachType.url">url</a-radio>
            <a-radio :value="TokenAttachType.header">headers</a-radio>
          </a-radio-group>
        </a-form-item>
      </div>
      <a-form-item label="地址">
        <a-textarea v-model:value="fileParams.url" auto-size :disabled="isDisabled"> </a-textarea>
      </a-form-item>

      <a-form-item label="名称">
        <a-input v-model:value="fileParams.title" placeholder="请输入文件名" />
      </a-form-item>

      <!-- 走IGS服务要这种方式 -->
      <a-upload-dragger
        v-if="['TIF', 'SHP', '6X'].includes(fileParams.type)"
        name="file"
        :action="`${resourceServerUrl}/files`"
        :accept="currentFileType ? currentFileType.accept : '*'"
        drag
        :before-upload="beforeUpload"
        @change="fileUploadChange"
      >
        <div class="upload-content">
          <a-tooltip slot="tip" placement="top">
            <template slot="title">
              <span>{{ uploadDraggerTip }}</span>
            </template>
            <mapgis-ui-iconfont type="mapgis-upload" :style="{ fontSize: '36px' }" />
            <p>{{ uploadDraggerLabel }}</p>
          </a-tooltip>
        </div>
      </a-upload-dragger>
      <!-- 走非IGS服务要这种方式 -->
      <slot name="customUploadDragger"></slot>
      <div :class="ns.e('footer')">
        <a-button @click="addFile" type="primary" block>添加</a-button>
      </div>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { addDataProps, addDataEmits } from './types'
import { useAddData } from './use-add-data'
import { TokenAttachType } from '@mapgis/webclient-common'

defineOptions({
  name: 'MapgisAddData'
})

const props = defineProps(addDataProps)
const emit = defineEmits(addDataEmits)

const ns = useNamespace('add-data')

const dataListRef = ref()

const {
  tab,
  tabs,
  serviceTypeOptions,
  serviceParams,
  fileParams,
  fileItems,
  showServiceSelect,
  currentFileType,
  showFileUploadParams,
  resourceServerUrl,
  uploadDraggerLabel,
  uploadDraggerTip,
  dataTypes,
  dataList,
  isDisabled,
  getServiceInfo,
  addService,
  fileUploadChange,
  addFile,
  beforeUpload,
  getDataList,
  addCustomService,
  handleAddCustomLayer,
  handleRemoveCustomLayer,
  setFileParams
} = useAddData(props, emit, dataListRef)

defineExpose({
  getDataList,
  addCustomService,
  setFileParams
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
