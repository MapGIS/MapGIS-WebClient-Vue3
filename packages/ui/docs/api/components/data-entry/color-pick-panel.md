# ColorPickPanel 颜色选择面板

可通过面板展示颜色选择器。

> `<mapgis-ui-color-pick-panel></mapgis-ui-color-pick-panel>`

## 基本用法

<preview path="../../../../components/data-entry/color-pick-panel/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明               | 类型                  | 默认值           | 版本 |
| -------------- | ------------------ | --------------------- | ---------------- | ---- |
| size           | 大小               | small\|default\|large | default          |      |
| label          | 标题               | string\|slot          |                  |      |
| color(v-model) | 颜色               | string                | rgb(255,255,102) |      |
| showColorText  | 是否显示颜色文本   | boolean               | true             |      |
| disableAlpha   | 是否禁用透明度     | boolean               | true             |      |
| colorFormat    | 颜色字符串输出格式 | rgb\|hex              | rgb              |      |
| disableConfirm | 是否禁用确认框     | boolean               | true             |      |
| labelCol       | 标签栅格占位格数   | number                | 6                |      |
| wrapperCol     | 控件栅格占位格数   | number                | 18               |      |
| colorStyle     | 颜色卡片样式       | object                |                  |      |

### 事件

| 事件名称 | 说明           | 回调参数                   | 版本 |
| -------- | -------------- | -------------------------- | ---- |
| change   | 变化时回调函数 | {hex,hex8,hsl,hsv,rgba,a\} |      |

:::
