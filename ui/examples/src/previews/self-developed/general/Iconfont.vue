<template>
  <div class="iconfont-preview">
    <a-input-search
      style="margin-bottom: 16px"
      placeholder="在此搜索图标，点击图标可复制代码"
      allowClear
      autoFocus
      @change="handleSearchIcon"
    />
    <ul>
      <li v-for="item in icons" :key="item.icon_id" @click="onCopied(text(item.font_class))">
        <mapgis-ui-iconfont :type="`mapgis-${item.font_class}`" class="icon" />
        <span class="icon-name"> {{ item.name }}</span>
      </li>
    </ul>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { message } from 'ant-design-vue'
import useClipboard from 'vue-clipboard3'
import iconfontConfigData from '../../../../assets/iconfont.json'

const iconfontConfig = reactive(iconfontConfigData)
const searchkey = ref('')
const { toClipboard } = useClipboard()

const icons = computed(() => {
  return iconfontConfig.glyphs.filter(icon => {
    return icon.font_class.includes(searchkey.value)
  })
})

const text = computed(() => {
  return function (type) {
    return `<mapgis-ui-iconfont type="mapgis-${type}" />`
  }
})

function handleSearchIcon(e) {
  searchkey.value = e.currentTarget.value
}

function onCopied(text) {
  toClipboard(text).then(() => {
    message.success(text)
  })
}
</script>

<style lang="less" scoped>
.iconfont-preview {
  ul,
  li {
    margin: 0;
    padding: 0;
    list-style: none;
    overflow: hidden;
  }

  li {
    float: left;
    width: 16.66%;
    text-align: center;
    list-style: none;
    cursor: pointer;
    height: 100px;
    transition:
      color 0.3s ease-in-out,
      background-color 0.3s ease-in-out;
    position: relative;
    margin: 3px 0;
    border-radius: 4px;
    overflow: hidden;
    padding: 10px 0 0;
    &:hover {
      background-color: var(--mapgis-color-primary);
      color: #fff;
    }
  }
  .icon {
    font-size: 36px;
    margin: 12px 0 8px;
    transition: transform 0.3s ease-in-out;
    will-change: transform;
  }
  .icon-name {
    display: block;
    text-align: center;
    transform: scale(0.83);
    white-space: nowrap;
  }
}
</style>
