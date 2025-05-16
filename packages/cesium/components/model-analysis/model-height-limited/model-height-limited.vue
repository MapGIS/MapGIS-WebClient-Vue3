<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="控高颜色">
        <mapgis-ui-color-picker v-model:color="limitedColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="控制高度">
        <mapgis-ui-input-number-panel
          v-model:value="height"
          size="medium"
          :range="[1, 5000]"
          :rangeShow="false"
          :step="1"
          :slider="true"
          :labelCol="{ span: 0 }"
          :wrapperCol="{ span: 24 }"
          @change="changeHeight"
        />
      </a-form-item>
      <a-form-item label="控高面显示"><a-switch v-model:checked="outline" size="small" /></a-form-item>
      <a-form-item v-if="outline" label="控高面颜色">
        <mapgis-ui-color-picker v-model:color="polygonColor" :disableAlpha="false" :showColorText="false" />
      </a-form-item>
      <a-form-item label="分析范围"> </a-form-item>
      <a-radio-group v-model:value="areaType" style="margin: 8px 0">
        <a-radio :value="AreaEnum.Draw"> 绘制区域 </a-radio>
        <a-radio :value="AreaEnum.Input"> 输入区域 </a-radio>
      </a-radio-group>
      <div v-show="areaType === AreaEnum.Draw" style="text-align: left; padding: 8px 0">
        <a-tooltip v-for="(item, i) in drawTypes" :key="i" :title="item.tip" placement="top">
          <a-button shape="circle" type="primary" @click="item.click" style="margin: 0 8px">
            <mapgis-ui-iconfont :type="item.icon" theme="filled" />
          </a-button>
        </a-tooltip>
      </div>
      <div v-show="areaType === AreaEnum.Input">
        <a-form-item label="圆心"> </a-form-item>
        <a-row :gutter="8">
          <a-col :span="12">
            <a-input-number v-model:value="circleData.longitude" :step="1">
              <template #addonBefore>
                <a-tooltip title="经度">
                  <mapgis-ui-iconfont type="mapgis-xzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
          <a-col :span="12">
            <a-input-number v-model:value="circleData.latitude" :step="1">
              <template #addonBefore>
                <a-tooltip title="纬度">
                  <mapgis-ui-iconfont type="mapgis-yzhouyidong" />
                </a-tooltip>
              </template>
            </a-input-number>
          </a-col>
        </a-row>
        <a-form-item label="半径"></a-form-item>
        <a-input-number v-model:value="circleData.radius" :step="1" addon-after="米" />
      </div>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-button type="primary" @click="analysis">分析</a-button>
      <a-button @click="clear">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { modelHeightLimitedProps, modelHeightLimitedEmits, AreaEnum } from './types'
import { useModelHeightLimited } from './use-model-height-limited'

defineOptions({
  name: 'Mapgis3dModelHeightLimited'
})

const props = defineProps(modelHeightLimitedProps)
const emit = defineEmits(modelHeightLimitedEmits)

const ns = useNamespace('3d-model-height-limited')

const { limitedColor, height, polygonColor, outline, areaType, drawTypes, circleData, changeHeight, analysis, clear } =
  useModelHeightLimited(props, emit)

defineExpose({
  analysis,
  clear
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
