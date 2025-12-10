<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <a-form-item v-if="fluidType === fluidTypeEnum.PointFluid" label="半径大小">
        <a-input-number :value="radius" :step="10" :min="0" :max="1000" @change="_changeRadius" addon-after="米" />
      </a-form-item>
      <a-form-item v-if="fluidType === fluidTypeEnum.PointFluid" label="流量大小">
        <a-input-number
          :value="pointFlow"
          :step="100"
          :min="0"
          :max="10000000"
          @change="_changePointFlow"
          addon-after="m³/s"
        />
      </a-form-item>
      <a-form-item v-if="fluidType === fluidTypeEnum.VolumeFluid" label="流量大小">
        <a-input-number
          :value="volumeFlow"
          :step="100"
          :min="0"
          :max="10000000"
          @change="_changeVolumeFlow"
          addon-after="m³/s"
        />
      </a-form-item>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { isNumber } from '@mapgis/webclient-vue3-ui-utils'
import { fluidTypeEnum } from './types'

defineProps({
  fluidType: {
    type: Number
  },

  radius: {
    type: Number
  },

  pointFlow: {
    type: Number
  },

  volumeFlow: {
    type: Number
  }
})

const emit = defineEmits({
  'update:radius': (value: string | string[]) => isNumber(value),
  'update:pointFlow': (value: string | string[]) => isNumber(value),
  'update:volumeFlow': (value: string | string[]) => isNumber(value)
})

const ns = useNamespace('3d-fluid-setting')

function _changeRadius(value) {
  emit('update:radius', value)
}

function _changePointFlow(value) {
  emit('update:pointFlow', value)
}

function _changeVolumeFlow(value) {
  emit('update:volumeFlow', value)
}
</script>
