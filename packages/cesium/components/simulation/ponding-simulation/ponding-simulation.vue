<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="日降雨量">
        <a-input-number v-model:value="rainFallDaily" :min="1" :max="2000" :step="100" addon-after="毫米" />
      </a-form-item>
      <a-form-item label="降雨等级">
        <a-select v-model:value="rainFallLevel" @change="setRainFallDaily">
          <a-select-option :value="RainFallLevelEnum.Small">小雨</a-select-option>
          <a-select-option :value="RainFallLevelEnum.Middle">中雨</a-select-option>
          <a-select-option :value="RainFallLevelEnum.Heavy">大雨</a-select-option>
          <a-select-option :value="RainFallLevelEnum.Rainstorm">暴雨</a-select-option>
        </a-select>
      </a-form-item>
      <a-form-item label="降雨时间">
        <a-select
          v-model:value="pondingTime"
          placeholder="请选择降雨时间"
          :options="pondingTimeList.map(item => ({ label: `${item} 小时`, value: item }))"
        >
          <template #dropdownRender="{ menuNode: menu }">
            <v-nodes :vnodes="menu" />
            <a-divider style="margin: 4px 0" />
            <a-flex>
              <a-input-number
                ref="pondingTimeInputRef"
                v-model:value="newPondingTime"
                :min="0"
                placeholder="请输入降雨时间"
              />
              <a-button @click="addPondingTime" style="margin-left: 8px">
                <template #icon>
                  <mapgis-ui-iconfont type="mapgis-plus" class="anticon" />
                </template>
                确定
              </a-button>
            </a-flex>
          </template>
        </a-select>
      </a-form-item>
      <a-form-item label="积水颜色">
        <mapgis-ui-color-picker v-model:color="floodColor" :showColorText="false" />
      </a-form-item>
      <a-form-item label="显示绘制面">
        <a-switch v-model:checked="polygonVisible" size="small" />
      </a-form-item>
      <a-form-item label="排水速度">
        <a-input-number v-model:value="drainageSpeed" :min="0" :step="10" addon-after="m³/h" />
      </a-form-item>
      <template v-if="progressVisible">
        <mapgis-ui-group-tab title="仿真进度"></mapgis-ui-group-tab>
        <a-form-item label="倍速">
          <a-select v-model:value="playSpeed" @change="setRainFallDaily">
            <a-select-option :value="0.5">0.5x</a-select-option>
            <a-select-option :value="1">1X</a-select-option>
            <a-select-option :value="2">2X</a-select-option>
            <a-select-option :value="4">4X</a-select-option>
            <a-select-option :value="8">8X</a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="积水高程">
          <a-input :value="currentHeight" readonly addon-after="米" />
        </a-form-item>
        <a-flex :class="ns.e('progress')" align="center">
          <a-slider
            :min="minHeight"
            :step="0.001"
            :max="maxHeight"
            v-model:value="currentHeight"
            :marks="timeMarks"
            :class="ns.em('progress', 'slider')"
          >
          </a-slider>
          <a-flex gap="4" align="center">
            <mapgis-ui-icon-identity
              :title="isPaused ? '播放' : '暂停'"
              :class="ns.em('progress', 'action')"
              :icon="isPaused ? 'mapgis-play-circle' : 'mapgis-pause-circle'"
              :width="16"
              :height="16"
              @click="continueStartOrPause"
            >
            </mapgis-ui-icon-identity>
            <mapgis-ui-icon-identity
              title="回到模拟仿真位置"
              :class="[ns.e('operation'), ns.em('operation', 'location')]"
              icon="mapgis-target-lock"
              :width="18"
              :height="18"
              @click="handleSimulateLocationClick"
            >
            </mapgis-ui-icon-identity>
          </a-flex>
        </a-flex>
      </template>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="simulate">仿真</a-button>
      <a-button type="primary" @click="refresh" :disabled="!refreshEnabled">重新模拟</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
    <mapgis-ui-mask :parentDivElement="maskParentDivElement" :loading="maskShow" :text="maskText" />
  </div>
</template>

<script setup lang="ts">
import { defineComponent, ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { pondingSimulationProps, pondingSimulationEmits, RainFallLevelEnum } from './types'
import { usePondingSimulation } from './use-ponding-simulation'

defineOptions({
  name: 'Mapgis3dPondingSimulation'
})

const props = defineProps(pondingSimulationProps)
const emit = defineEmits(pondingSimulationEmits)

const ns = useNamespace('3d-ponding-simulation')

const pondingTimeInputRef = ref()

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
  rainFallDaily,
  rainFallLevel,
  floodColor,
  drainageSpeed,
  progressVisible,
  currentHeight,
  playSpeed,
  minHeight,
  maxHeight,
  pondingTime,
  pondingTimeList,
  newPondingTime,
  isPaused,
  timeMarks,
  polygonVisible,
  maskShow,
  maskText,
  // 计算属性
  maskParentDivElement,
  refreshEnabled,
  // 方法
  addPondingTime,
  refresh,
  setRainFallDaily,
  continueStartOrPause,
  handleSimulateLocationClick,
  simulate,
  clearState
} = usePondingSimulation(props, emit, pondingTimeInputRef)

defineExpose({
  simulate,
  clearState,
  refresh
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
