<template>
  <div style="padding: 0 12px">
    <a-divider orientation="left">主题风格</a-divider>
    <a-radio-group v-model:value="themeValue" button-style="solid" @change="handleThemeChange">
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
        <el-color-picker :model-value="theme.token.colorPrimary" @active-change="toggleColorPrimary" />
      </a-form-item>
      <a-form-item label="基础文本色">
        <el-color-picker :model-value="theme.token.colorTextBase" @active-change="toggleColorTextBase" />
      </a-form-item>
      <a-form-item label="基础背景色">
        <el-color-picker :model-value="theme.token.colorBgBase" @active-change="toggleColorBgBase" />
      </a-form-item>
    </a-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useAppStore } from '../../stores/app'
const appStore = useAppStore()
const { theme, themeList, toggleAlgorithm, toggleTheme, toggleColorPrimary, toggleColorTextBase, toggleColorBgBase } =
  appStore
const { isDarkAlgorithm } = storeToRefs(appStore)

const themeValue = ref(0)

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
:deep(.el-color-picker__trigger) {
  border: 1px solid var(--mapgis-color-border);
  .el-color-picker__color {
    border: 1px solid var(--mapgis-color-border);
  }
}
:deep(.el-color-picker) {
  &:hover:not(.is-disabled, .is-focused) .el-color-picker__trigger {
    border-color: var(--mapgis-color-border);
  }
}
</style>
