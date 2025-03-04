<template>
  <div class="command-card-preview">
    <a-radio-group v-model:value="size" button-style="solid">
      <a-radio-button value="small"> small </a-radio-button>
      <a-radio-button value="default"> default </a-radio-button>
      <a-radio-button value="large"> large </a-radio-button>
    </a-radio-group>
    <br />
    <br />
    <mapgis-ui-command-card :size="size" :loading="loading" :box-shadow="true" :commands="commands">
      <template #title>Card title</template>
      <p>card content</p>
      <p>card content</p>
      <p>card content</p>
    </mapgis-ui-command-card>
    <a-button style="margin-top: 16px" @click="handleClick"> Toggle loading </a-button>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const size = ref('default')
const loading = ref(true)
const commands = ref([
  {
    title: '新增',
    icon: 'mapgis-plus',
    method: handleCommandClick
  },
  {
    title: '批量删除',
    icon: 'mapgis-delete',
    method: handleCommandClick
  },
  {
    title: '确认',
    icon: 'mapgis-check',
    method: handleCommandClick
  },
  {
    title: '关闭',
    icon: 'mapgis-close',
    method: handleCommandClick
  }
])

function handleCommandClick(command) {
  console.log(command)
}

function handleClick() {
  loading.value = !loading.value
}
</script>

<style></style>
