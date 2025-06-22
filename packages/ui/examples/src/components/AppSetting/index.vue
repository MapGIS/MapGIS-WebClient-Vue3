<template>
  <div style="padding: 0 12px">
    <a-divider orientation="left">主题风格</a-divider>
    <a-radio-group v-model:value="themeIndex" button-style="solid" @change="handleThemeChange">
      <a-radio-button v-for="(item, index) in themeList" :key="index" :value="index">
        {{ item.name }}
      </a-radio-button>
    </a-radio-group>
    <a-divider orientation="left">颜色</a-divider>
    <a-form labelAlign="left" :label-col="labelCol" :wrapper-col="wrapperCol">
      <a-form-item label="算法">
        <a-switch :checked="isDarkAlgorithm" checked-children="暗" un-checked-children="浅" @change="toggleAlgorithm" />
      </a-form-item>
      <a-form-item label="品牌主色">
        <mapgis-ui-color-picker
          :color="theme.token.colorPrimary"
          :showColorText="false"
          @update:color="toggleColorPrimary"
        />
      </a-form-item>
      <a-form-item label="基础文本色">
        <mapgis-ui-color-picker
          :color="theme.token.colorTextBase"
          :showColorText="false"
          @update:color="toggleColorTextBase"
        />
      </a-form-item>
      <a-form-item label="基础背景色">
        <mapgis-ui-color-picker
          :color="theme.token.colorBgBase"
          :showColorText="false"
          @update:color="toggleColorBgBase"
        />
      </a-form-item>
      <a-form-item label="透明度">
        <a-slider :value="themeOpacity" :min="0" :max="1" :step="0.01" @change="toggleThemeOpacity(theme, $event)" />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useAppStore } from '../../stores/app'

const appStore = useAppStore()
const { theme, themeOpacity, isDarkAlgorithm, themeIndex } = storeToRefs(appStore)
const {
  themeList,
  toggleAlgorithm,
  toggleTheme,
  toggleColorPrimary,
  toggleColorTextBase,
  toggleColorBgBase,
  toggleThemeOpacity
} = appStore
const labelCol = { span: 8 }
const wrapperCol = { span: 14 }

function handleThemeChange(e) {
  toggleTheme(themeList[e.target.value])
}
</script>

<style lang="less" scoped>
:deep(.ant-form-item-control) {
  text-align: right;
}
</style>
