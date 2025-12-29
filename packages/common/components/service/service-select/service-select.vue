<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="服务类型">
        <a-select v-model:value="serviceType" @change="handleServiceTypeChange">
          <a-select-option v-for="{ label, type } in showServiceTypes" :key="type" :value="type" :title="label">
            {{ label }}
          </a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item :class="[ns.e('server')]" :labelCol="{ span: 24 }" :wrapperCol="{ span: 0 }">
        <template #label>
          <div :class="ns.e('server-label')">
            <div>
              <span style="padding-right: 4px">服务地址</span>
              <a-tooltip placement="topLeft">
                <template #title>
                  <span>可以通过配置目录服务器来选择对应类型的服务</span>
                </template>
                <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
              </a-tooltip>
            </div>
            <div v-show="!isThirdPartyServiceType" :class="ns.e('server-addon')">
              <a-popover
                v-model:open="serverConfigVisible"
                title="目录服务器配置"
                placement="bottomRight"
                trigger="click"
                :overlay-style="{ width: '320px' }"
              >
                <template #content>
                  <div :class="[ns.e('server-form')]">
                    <a-form :model="serverConfigFormData" layout="vertical">
                      <a-form-item label="服务根地址" :help="serviceRootUrlHelp">
                        <a-textarea
                          v-model:value="serverConfigFormData.rootUrl"
                          :title="serverConfigFormData.rootUrl || 'http(s)://<server>:<port>/igs/rest/services'"
                          placeholder="http(s)://<server>:<port>/igs/rest/services"
                        />
                      </a-form-item>
                      <a-form-item>
                        <a-checkbox
                          v-model:checked="serverConfigFormData.useToken"
                          @change="handleServerConfigUseTokenChange"
                        >
                          指定令牌
                        </a-checkbox>
                      </a-form-item>
                      <a-form-item v-if="serverConfigFormData.useToken" label="令牌">
                        <a-textarea
                          v-model:value="serverConfigFormData.token"
                          placeholder="请输入令牌"
                          :title="serverConfigFormData.token"
                        />
                      </a-form-item>
                      <a-form-item>
                        <a-button type="primary" block @click="handleServerConfigSubmit"> 确定 </a-button>
                      </a-form-item>
                    </a-form>
                  </div>
                </template>
                <div :class="[ns.e('server-config')]">
                  <mapgis-ui-iconfont type="mapgis-setting" title="配置服务器" />
                </div>
              </a-popover>
              <a-divider v-if="hasServiceRootUrl" type="vertical"></a-divider>
              <a-popover
                v-if="hasServiceRootUrl"
                v-model:open="serviceListVisible"
                title="选择服务"
                placement="bottomRight"
                trigger="click"
                :overlayStyle="{ width: dropdownWidth ? dropdownWidth + 'px' : '320px' }"
              >
                <template #content>
                  <ServiceSelectList
                    :serviceRootUrl="serviceRootUrl"
                    :serviceRootToken="serviceRootTokenValue"
                    :serviceProtocol="currentServiceTypeItem?.protocol"
                    :originalServiceType="currentServiceTypeItem?.originalServiceType"
                    :currentServiceUrl="serviceUrl"
                    :visible="serviceListVisible"
                    @select="handleServiceSelect"
                  />
                </template>
                <div :class="[ns.e('server-config')]">
                  <mapgis-ui-iconfont type="mapgis-down" title="选择服务" />
                </div>
              </a-popover>
            </div>
          </div>
        </template>
      </a-form-item>
      <a-form-item
        :class="[ns.e('service-url')]"
        :labelCol="{ span: 0 }"
        :wrapperCol="{ span: 24 }"
        :validate-status="serviceUrlStatus"
        :help="serviceUrlHelp"
      >
        <a-textarea
          v-model:value="serviceUrl"
          :placeholder="currentServiceTypeItem?.template"
          :title="serviceUrl || currentServiceTypeItem?.template"
          @blur="handleValidateServiceUrl"
          @change="handleValidateServiceUrl"
        >
        </a-textarea>
      </a-form-item>
      <a-form-item :class="[ns.e('server')]" :labelCol="{ span: 24 }" :wrapperCol="{ span: 0 }">
        <template #label>
          <a-checkbox v-model:checked="needServiceToken" @change="handleNeedServiceTokenChange">
            访问此服务需要令牌
          </a-checkbox>
        </template>
      </a-form-item>
      <template v-if="needServiceToken">
        <a-form-item label="令牌字段名">
          <a-input v-model:value="serviceTokenKey" placeholder="请输入令牌字段名" />
        </a-form-item>
        <a-form-item label="令牌值">
          <a-textarea v-model:value="serviceTokenValue" placeholder="请输入令牌值" />
        </a-form-item>
        <a-form-item label="令牌位置">
          <a-radio-group v-model:value="tokenAttachType" style="width: 100%">
            <a-radio-button value="url">查询参数</a-radio-button>
            <a-radio-button value="header">请求头</a-radio-button>
          </a-radio-group>
        </a-form-item>
      </template>
      <slot></slot>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { serviceSelectProps, serviceSelectEmits } from './types'
import { useServiceSelect } from './use-service-select'
import ServiceSelectList from './service-select-list.vue'

defineOptions({
  name: 'MapgisServiceSelect'
})

const props = defineProps(serviceSelectProps)
const emit = defineEmits(serviceSelectEmits)

const ns = useNamespace('service-select')

const {
  serviceRootUrl,
  serviceRootTokenValue,
  serviceRootUrlHelp,
  serviceType,
  serviceUrl,
  serviceTokenKey,
  serviceTokenValue,
  tokenAttachType,
  serverConfigFormData,
  serverConfigVisible,
  needServiceToken,
  serviceListVisible,
  serviceUrlStatus,
  serviceUrlHelp,
  // 计算属性
  showServiceTypes,
  currentServiceTypeItem,
  isThirdPartyServiceType,
  hasServiceRootUrl,
  // 方法
  handleServiceTypeChange,
  handleServerConfigUseTokenChange,
  handleServerConfigSubmit,
  handleNeedServiceTokenChange,
  handleServiceSelect,
  handleValidateServiceUrl
} = useServiceSelect(props, emit)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
