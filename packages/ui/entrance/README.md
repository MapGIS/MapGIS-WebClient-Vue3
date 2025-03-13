# MapGIS Client Vue UI

## 特性

- 开箱即用的高质量 Vue 3组件
- 丰富的文档和示例

## 安装

```
# npm
npm install @mapgis/client-vue-ui

# yarn
yarn add @mapgis/client-vue-ui

# pnpm
$ pnpm add @mapgis/client-vue-ui
```

## 用法

在 main.ts 中写入以下内容：

### 完整引入

```js
import { createApp } from 'vue'
import App from './App.vue'
import MapGISUIComponents from '@mapgis/client-vue-ui'
import '@mapgis/client-vue-ui/dist/index.css'

createApp(App).use(MapGISUIComponents).mount('#app')
```

### 按需导入

默认支持基于 ES modules 的 tree shaking，直接引入 import { Aaa } from '@mapgis/client-vue-ui'; 就会有按需加载的效果

```vue
<template>
  <aaa></aaa>
</template>

<script>
import { Aaa } from '@mapgis/client-vue-ui'
export default {
  components: { Aaa }
}
</script>
```
