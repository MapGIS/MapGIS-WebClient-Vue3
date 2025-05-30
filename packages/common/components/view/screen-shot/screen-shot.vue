<template>
  <div :class="[ns.b()]">
    <a-flex gap="small" align="center">
      <a-input v-model:value="filename" placeholder="请输入图片名称" allow-clear></a-input>
      <a-select v-model:value="format" :options="pictureTypeOptions"></a-select>
      <mapgis-ui-icon-identity
        title="下载"
        :class="[ns.e('download'), !isAllowDownload && ns.em('download', 'disabled')]"
        icon="mapgis-download"
        :width="24"
        :height="24"
        @click="handlePictureDownload"
      />
    </a-flex>
    <template v-if="showPDFConfig">
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="PDF宽度">
          <mapgis-ui-input-number-panel
            v-model:value="width"
            size="medium"
            :range="[1, 5000]"
            :rangeShow="false"
            :step="50"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            addon-after=""
          />
        </a-form-item>
        <a-form-item label="PDF高度">
          <mapgis-ui-input-number-panel
            v-model:value="height"
            size="medium"
            :range="[1, 5000]"
            :rangeShow="false"
            :step="50"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            addon-after=""
          />
        </a-form-item>
      </mapgis-ui-setting-form>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { screenShotProps, screenShotEmits } from './types'
import { useScreenShot } from './use-screen-shot'

defineOptions({
  name: 'MapgisScreenShot'
})

const props = defineProps(screenShotProps)
const emit = defineEmits(screenShotEmits)

const ns = useNamespace('screen-shot')

const { format, filename, width, height, pictureTypeOptions, isAllowDownload, showPDFConfig, handlePictureDownload } =
  useScreenShot(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
