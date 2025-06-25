<template>
  <div :class="[ns.b()]">
    <mapgis-ui-tab-panel :tabs="symbolTabs" v-model:activeKey="activeSymbolKey" @change="handleChangeSymbol">
    </mapgis-ui-tab-panel>
    <div v-show="!parametersVisible">
      <a-list
        item-layout="horizontal"
        size="small"
        :pagination="pagination"
        :data-source="particles"
        :class="[particles.length === 0 && ns.e('empty')]"
      >
        <a-empty :image="emptyImage" v-if="particles.length === 0" :class="[ns.em('empty', 'image')]">
          <template #description>
            <span> 选择上方粒子类型 <br />点击添加按钮在地图上单击添加粒子 </span>
          </template>
        </a-empty>
        <template #header>
          <mapgis-ui-group-tab title="粒子列表">
            <template #handle>
              <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange"> 批量操作 </a-checkbox>
            </template>
          </mapgis-ui-group-tab>
        </template>
        <template #renderItem="{ item }">
          <a-list-item key="item.id" :class="ns.e('item')" @click="handleParticleClick(item)">
            <mapgis-ui-icon-identity
              :icon="particleIcon(item)"
              :width="16"
              :height="16"
              :class="[item.visible && ns.em('item', 'visible')]"
              @click="handleParticleIconClick(item)"
            >
            </mapgis-ui-icon-identity>
            <span :class="ns.em('item', 'name')">{{ item.name }}</span>
            <mapgis-ui-icon-identity
              title="配置"
              :class="[ns.e('operation'), ns.em('item', 'icon')]"
              icon="mapgis-setting"
              :width="16"
              :height="16"
              @click="handleParticleSettingClick(item)"
            >
            </mapgis-ui-icon-identity>
            <a-popconfirm
              title="确定删除该粒子吗?"
              ok-text="确定"
              cancel-text="取消"
              @confirm="handleParticleDeleteClick(item)"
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
            <a-checkbox
              :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
              :checked="isParticleSelected(item)"
              @change="handleParticleSelectChange(item, $event)"
            >
            </a-checkbox>
          </a-list-item>
        </template>
      </a-list>
      <div :class="ns.e('footer')" v-show="batchOperation">
        <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
        <a-button type="primary" :disabled="!isSelectedParticleValid" @click="handleBatchParticleSettingClick">
          设置
        </a-button>
        <a-popconfirm
          title="确定删除所选择的粒子吗?"
          ok-text="确定"
          cancel-text="取消"
          @confirm="handleBatchParticleDeleteClick"
        >
          <a-button danger :disabled="!isSelectedParticleValid">删除</a-button>
        </a-popconfirm>
        <a-dropdown>
          <template #overlay>
            <a-menu @click="handleMoreOperationClick">
              <a-menu-item key="visible" :disabled="!isSelectedParticleValid">可见</a-menu-item>
              <a-menu-item key="invisible" :disabled="!isSelectedParticleValid">不可见</a-menu-item>
            </a-menu>
          </template>
          <a-button>
            更多
            <mapgis-ui-iconfont type="mapgis-down" />
          </a-button>
        </a-dropdown>
      </div>
    </div>
    <template v-if="parametersVisible">
      <mapgis-ui-group-tab
        title="粒子列表"
        :hasLeftMargin="false"
        :class="ns.m('home')"
        @click="handleReturnParticleList"
      >
        <template #front>
          <mapgis-ui-iconfont type="mapgis-left" />
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
        <a-form-item label="名称" v-if="currentParticle">
          <a-input v-model:value="currentParticle.name" />
        </a-form-item>
        <a-form-item label="发射类型">
          <a-select
            v-model:value="currentParticleParameters.emitterType"
            @change="handleParticleParameterChange('emitterType', $event)"
          >
            <a-select-option value="BoxEmitter">盒状放射</a-select-option>
            <a-select-option value="CircleEmitter">圆形放射</a-select-option>
            <a-select-option value="ConeEmitter">锥形放射</a-select-option>
            <a-select-option value="SphereEmitter">球形放射</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="发射速率">
          <a-input-number
            v-model:value="currentParticleParameters.emissionRate"
            :min="1"
            :step="1"
            addon-after="个/秒"
            @change="handleParticleParameterChange('emissionRate', $event)"
          />
        </a-form-item>
        <a-form-item label="生命周期">
          <a-slider
            v-model:value="currentParticleParameters.particleLife"
            :min="0.1"
            :max="30"
            :step="0.1"
            range
            @change="handleParticleParameterChange('particleLife', $event)"
          />
        </a-form-item>
        <a-form-item label="速度范围">
          <a-slider
            v-model:value="currentParticleParameters.speed"
            :min="0"
            :max="30"
            :step="1"
            range
            @change="handleParticleParameterChange('speed', $event)"
          />
        </a-form-item>
        <a-form-item label="粒子大小">
          <mapgis-ui-input-number-panel
            v-model:value="currentParticleParameters.imageSize"
            size="medium"
            :range="[1, 60]"
            :rangeShow="false"
            :step="1"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            @change="handleParticleParameterChange('imageSize', $event)"
          />
        </a-form-item>
        <a-form-item label="初始比例">
          <mapgis-ui-input-number-panel
            v-model:value="currentParticleParameters.startScale"
            size="medium"
            :range="[0, 10]"
            :rangeShow="false"
            :step="0.5"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            @change="handleParticleParameterChange('startScale', $event)"
          />
        </a-form-item>
        <a-form-item label="结束比例">
          <mapgis-ui-input-number-panel
            v-model:value="currentParticleParameters.endScale"
            size="medium"
            :range="[0, 10]"
            :rangeShow="false"
            :step="0.5"
            :slider="true"
            :labelCol="{ span: 0 }"
            :wrapperCol="{ span: 24 }"
            @change="handleParticleParameterChange('endScale', $event)"
          />
        </a-form-item>
      </mapgis-ui-setting-form>
      <mapgis-ui-setting-footer :divider="false" v-show="isAddMode">
        <a-button type="primary" @click="addParticle">添加</a-button>
      </mapgis-ui-setting-footer>
    </template>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { particleSystemProps, particleSystemEmits } from './types'
import { useParticleSystem } from './use-particle-system'

defineOptions({
  name: 'Mapgis3dParticleSystem'
})

const props = defineProps(particleSystemProps)
const emit = defineEmits(particleSystemEmits)

const ns = useNamespace('3d-particle-system')

const {
  particles,
  activeSymbolKey,
  currentParticleParameters,
  currentParticle,
  allSelect,
  emptyImage,
  symbolTabs,
  parametersVisible,
  isAddMode,
  particleIcon,
  batchOperation,
  pagination,
  isParticleSelected,
  isSelectedParticleValid,
  handleChangeSymbol,
  handleReturnParticleList,
  handleParticleClick,
  handleParticleIconClick,
  handleParticleSettingClick,
  handleParticleDeleteClick,
  handleParticleSelectChange,
  handleBatchOperationChange,
  handleAllSelectChange,
  handleBatchParticleSettingClick,
  handleBatchParticleDeleteClick,
  handleMoreOperationClick,
  handleParticleParameterChange,
  addParticle,
  getParticles,
  clearState,
  clear
} = useParticleSystem(props, emit)

defineExpose({
  getParticles,
  clearState,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
