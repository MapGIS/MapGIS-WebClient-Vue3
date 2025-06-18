<template>
  <a-popover placement="bottomRight">
    <template #content>
      <a-form>
        <a-form-item label="主题风格">
          <a-select
            v-model:value="themeIndex"
            :getPopupContainer="triggerNode => triggerNode.parentNode"
            @change="handleThemeChange"
          >
            <a-select-option v-for="(item, index) in themeList" :key="index" :value="index">
              {{ item.name }}
            </a-select-option>
          </a-select>
        </a-form-item>
        <a-form-item label="品牌主色">
          <mapgis-ui-color-picker
            :color="theme.token.colorPrimary"
            :showColorText="false"
            @update:color="toggleColorPrimary"
          />
        </a-form-item>
        <a-form-item label="透明度">
          <a-slider :value="themeOpacity" :min="0" :max="1" :step="0.01" @change="toggleThemeOpacity(theme, $event)" />
        </a-form-item>
      </a-form>
    </template>
    <span>
      <SkinOutlined />
    </span>
  </a-popover>
</template>

<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { SkinOutlined } from '@ant-design/icons-vue'
import { useAppStore } from '../../stores/app'

const appStore = useAppStore()
const { theme, themeOpacity, themeIndex } = storeToRefs(appStore)
const { themeList, toggleTheme, toggleColorPrimary, toggleThemeOpacity } = appStore

function handleThemeChange(value) {
  toggleTheme(themeList[value])
}
</script>
