<template>
  <div class="img-checkbox-preview">
    <a-divider orientation="left">多选框单独使用</a-divider>
    <mapgis-ui-img-checkbox
      :title="themeConfig[0].name"
      :img="themeConfig[0].thumbnail"
      :value="themeConfig[0].mode"
      :checked="true"
      @change="handleChange"
    />
    <a-divider orientation="left">多选框组单选</a-divider>
    <mapgis-ui-img-checkbox-group :default-values="[themeMode]" @change="handleSingleThemeModeChange">
      <mapgis-ui-img-checkbox
        v-for="theme in themeConfig"
        :key="theme.name"
        :title="theme.name"
        :img="theme.thumbnail"
        :value="theme.mode"
      />
    </mapgis-ui-img-checkbox-group>
    <a-divider orientation="left">多选框组多选</a-divider>
    <mapgis-ui-img-checkbox-group :default-values="themeModes" :multiple="true" @change="handleMultipleThemeModeChange">
      <mapgis-ui-img-checkbox
        v-for="theme in themeConfig"
        :key="theme.name"
        :title="theme.name"
        :img="theme.thumbnail"
        :value="theme.mode"
      />
    </mapgis-ui-img-checkbox-group>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const themeConfig = reactive([
  {
    name: '经典深色',
    thumbnail: '/night.png',
    mode: 'night'
  },
  {
    name: '经典浅色',
    thumbnail: '/light.png',
    mode: 'light'
  },
  {
    name: '科技风格',
    thumbnail: '/technology.png',
    mode: 'technology'
  }
])

const themeMode = ref('night')
const themeModes = reactive(['night', 'light'])

function handleChange({ value, checked }) {
  console.log(value, checked)
}

function handleSingleThemeModeChange(values) {
  console.log(values)
}

function handleMultipleThemeModeChange(values) {
  console.log(values)
}
</script>

<style lang="less" scoped></style>
