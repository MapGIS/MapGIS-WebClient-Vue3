<template>
  <a-form
    ref="formRef"
    v-drag
    layout="vertical"
    :model="formState"
    :rules="rules"
    class="mapgis-component-panel add-data-panel"
  >
    <a-form-item label="类型" name="type">
      <a-select v-model:value="formState.type" style="width: 100%" @change="handleTypeChange">
        <a-select-option v-for="item in typeList" :key="item.type" :value="item.type">
          {{ item.label }}
        </a-select-option>
      </a-select>
    </a-form-item>
    <a-form-item name="url">
      <template #label>
        <span style="padding-right: 4px">地址</span>
        <a-tooltip :title="urlPlaceholder">
          <InfoCircleOutlined />
        </a-tooltip>
      </template>
      <a-input v-model:value="formState.url" :placeholder="urlPlaceholder" @change="handleUrlChange" />
    </a-form-item>
    <a-form-item label="名称" name="name">
      <a-input v-model:value="formState.title" placeholder="请输入名称" />
    </a-form-item>
    <mapgis-ui-setting-footer :divider="false">
      <a-button @click="emit('cancal')"> 取消 </a-button>
      <a-button type="primary" @click="handleOk"> 确定 </a-button>
    </mapgis-ui-setting-footer>
  </a-form>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { InfoCircleOutlined } from '@ant-design/icons-vue'
import type { Rule } from 'ant-design-vue/es/form'
import { LayerType } from '@mapgis/webclient-common'
import { validURL } from '../../utils/validate'

const emit = defineEmits({ cancal: null, ok: null })

const formRef = ref()

const formState = reactive({
  title: '',
  type: '',
  url: ''
})
const urlPlaceholder = ref('')

const typeList = [
  {
    type: LayerType.IGSMapImage,
    label: 'MapGIS 地图服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/MapServer'
  },
  {
    type: LayerType.IGSTile,
    label: 'MapGIS 瓦片服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/TileServer'
  },
  {
    type: LayerType.IGSVectorTile,
    label: 'MapGIS 矢量瓦片服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/VectorTileServer'
  },
  {
    type: LayerType.IGSFeature,
    label: 'MapGIS 要素服务(需要指定图层ID)',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/FeatureServer/{layerId}'
  },
  {
    type: LayerType.IGSScene,
    label: 'MapGIS 场景服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/SceneServer'
  },
  {
    type: LayerType.M3DModelCache,
    label: 'MapGIS M3D服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/M3dServer'
  },
  {
    type: LayerType.WMS,
    label: 'OGC WMS',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/WMSServer或者WMS标准格式'
  },
  {
    type: LayerType.WMTS,
    label: 'OGC WMTS',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/WMTSServer或者WMTS标准格式'
  },
  {
    type: LayerType.GeoJSON,
    label: 'GeoJSON',
    template: 'http://<server>:<port>/<path>/*.geojson或其他返回GeoJSON的URL'
  },
  {
    type: LayerType.terrain,
    label: '地形缓存服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/TerrainServer或者地形缓存服务标准格式'
  },
  {
    type: LayerType.cesium3DTilesModelCache,
    label: '3D Tiles服务',
    template: 'http://<server>:<port>/igs/rest/services/<serviceName>/3DTilesServer或者3D Tiles服务标准格式'
  }
]

const rules: Record<string, Rule[]> = {
  title: [{ required: true, message: '名称不能为空', trigger: 'blur' }],
  url: [
    {
      validator: async function validateServiceUrl(_rule, value) {
        if (!validURL(value.toLowerCase())) {
          return Promise.reject('无效的服务地址')
        } else {
          return Promise.resolve()
        }
      },
      trigger: 'blur'
    }
  ]
}

formState.type = LayerType.M3DModelCache
handleTypeChange(formState.type)

function handleTypeChange(value) {
  const item = typeList.find(item => item.type === value)
  urlPlaceholder.value = item.template
}

function handleUrlChange(e) {
  // 截取倒数第二个/和最后一个/之间的内容，并赋值给formState.name，做好判断，防止/不存在的情况
  let url = e.target.value
  if (url.lastIndexOf('/') !== -1) {
    if (formState.type === LayerType.GeoJSON) {
      // GeoJSON获取最后的内容
      formState.title = url.substring(url.lastIndexOf('/') + 1)
    } else {
      url = url.substring(0, url.lastIndexOf('/'))
      if (formState.type === LayerType.IGSFeature) {
        // IGSFeature获取倒数第三个/和倒数第二个/之间的内容
        if (url.lastIndexOf('/') !== -1) {
          url = url.substring(0, url.lastIndexOf('/'))
          formState.title = url.slice(url.lastIndexOf('/') + 1)
        }
      } else {
        if (url.lastIndexOf('/') !== -1) {
          formState.title = url.slice(url.lastIndexOf('/') + 1)
        }
      }
    }
  }
}

async function handleOk() {
  try {
    await formRef.value.validateFields()

    const data = { ...formState, state: 0, id: Date.now().toString(), jump: undefined as boolean | undefined }

    if (
      formState.type === LayerType.M3DModelCache ||
      formState.type === LayerType.IGSScene ||
      formState.type === LayerType.cesium3DTilesModelCache
    ) {
      data.jump = true
    }

    emit('ok', data)

    formState.title = ''
    formState.url = ''
  } catch (errorInfo) {}
}
</script>

<style less scoped>
.add-data-panel {
  width: 560px !important;
}
</style>
