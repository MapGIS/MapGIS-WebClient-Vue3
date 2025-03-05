# CollapseButton 折叠按钮

可用于面板分割后的折叠。

> `<mapgis-ui-collapse-button></mapgis-ui-collapse-button>`

## 基本用法

<preview path="../../../../../examples/src/previews/self-developed/data-display/CollapseButton.vue"></preview>

:::api

## API

### 属性

| 参数               | 说明                           | 类型                     | 默认值 | 版本 |
| ------------------ | ------------------------------ | ------------------------ | ------ | ---- |
| direction          | 折叠方向，位于被折叠区域的位置 | left\|right\|top\|bottom | right  |      |
| collapsed(v-model) | 折叠状态                       | boolean                  | false  |      |
| zIndex             | 层叠顺序                       | number                   | 1      |      |

### 事件

| 事件名称 | 说明       | 回调参数  | 版本 |
| -------- | ---------- | --------- | ---- |
| change   | 变化时回调 | collapsed |      |

:::
