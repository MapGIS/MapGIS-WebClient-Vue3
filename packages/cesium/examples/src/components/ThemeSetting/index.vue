<template>
  <a-popover placement="bottomRight">
    <template #content>
      <a-form>
        <a-form-item label="主题风格">
          <a-select
            v-model:value="themeValue"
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
      </a-form>
    </template>
    <span>
      <SkinOutlined />
    </span>
  </a-popover>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { SkinOutlined } from '@ant-design/icons-vue'
import { useAppStore } from '../../stores/app'
const appStore = useAppStore()
const { theme, themeList, toggleTheme, toggleColorPrimary } = appStore
const themeValue = ref(4)

function handleThemeChange(value) {
  toggleTheme(themeList[value])
}
</script>
