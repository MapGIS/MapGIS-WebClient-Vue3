<template>
  <div class="mask-preview">
    <div class="mask-wrapper">
      <mapgis-ui-mask parentDivClass="mask-wrapper" :loading="maskShow" :text="maskText" :percent="percent">
      </mapgis-ui-mask>
      <a-button type="primary" @click="handleClick">分析</a-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const maskShow = ref(false)
const maskText = ref('正在分析中, 请稍等... 0%')
const percent = ref(0)

function handleClick() {
  maskShow.value = true
  const interval = setInterval(() => {
    percent.value += 10
    maskText.value = `正在分析中, 请稍等... ${percent.value}%`
    if (percent.value === 100) {
      maskShow.value = false
      percent.value = 0
      clearInterval(interval)
    }
  }, 200)
}
</script>

<style lang="less" scoped></style>
