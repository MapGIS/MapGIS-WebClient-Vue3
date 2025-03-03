<template>
  <div class="color-checkbox-preview">
    <a-divider orientation="left">多选框单独使用</a-divider>
    <mapgis-ui-color-checkbox
      :value="colorConfig[0].name"
      :color="colorConfig[0].color"
      :checked="true"
      @change="handleChange"
    />
    <a-divider orientation="left">多选框组单选</a-divider>
    <mapgis-ui-color-checkbox-group :default-values="[color]" @change="handleSingleColorChange">
      <mapgis-ui-color-checkbox
        v-for="colorItem in colorConfig"
        :key="colorItem.name"
        :value="colorItem.name"
        :color="colorItem.color"
      />
    </mapgis-ui-color-checkbox-group>
    <a-divider orientation="left">多选框组多选</a-divider>
    <mapgis-ui-color-checkbox-group :default-values="colors" :multiple="true" @change="handleMultipleColorChange">
      <mapgis-ui-color-checkbox
        v-for="colorItem in colorConfig"
        :key="colorItem.name"
        :value="colorItem.name"
        :color="colorItem.color"
      />
    </mapgis-ui-color-checkbox-group>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'

const colorConfig = reactive([
  { name: 'dust-red', color: '#f5222d' },
  { name: 'volcano', color: '#fa541c' },
  { name: 'sunrise-yellow', color: '#fadb14' },
  { name: 'polar-green', color: '#3eaf7c' },
  { name: 'cyan', color: '#13c2c2' },
  { name: 'daybreak-blue', color: '#1890ff' },
  { name: 'golden-purple', color: '#722ed1' },
  { name: 'magenta', color: '#eb2f96' }
])

const color = ref('daybreak-blue')

const colors = reactive(['daybreak-blue', 'magenta'])

function handleChange({ value, color, checked }) {
  console.log(value, color, checked)
}

function handleSingleColorChange(values, colors) {
  console.log(values, colors)
}

function handleMultipleColorChange(values, colors) {
  console.log(values, colors)
}
</script>

<style lang="less" scoped></style>
