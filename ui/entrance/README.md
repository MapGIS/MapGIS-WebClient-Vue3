# MapGIS Components Library A

## 特性

- 开箱即用的高质量 Vue 3组件
- 丰富的文档和示例

## 安装

```
# npm
npm install @mapgis/components-liba

# yarn
yarn add @mapgis/components-liba

# pnpm
$ pnpm add @mapgis/components-liba
```

## 用法

在 main.ts 中写入以下内容：

### 完整引入

```js
import { createApp } from 'vue'
import App from './App.vue'
import MapGISComponents from '@mapgis/components-liba'
import '@mapgis/components-liba/dist/index.css'

createApp(App).use(MapGISComponents).mount('#app')
```

### 按需导入

默认支持基于 ES modules 的 tree shaking，直接引入 import { Aaa } f'@mapgis/components-liba'; 就会有按需加载的效果

```vue
<template>
  <aaa></aaa>
</template>

<script>
import { Aaa } from '@mapgis/components-liba'
export default {
  components: { Aaa }
}
</script>
```
