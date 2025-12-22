# ColorPicker 颜色选择器

颜色选择器。

> `<mapgis-ui-color-picker></mapgis-ui-color-picker>`

## 基本用法

<preview path="../../../../components/data-entry/color-picker/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明                                       | 类型                  | 默认值           | 版本 |
| -------------- | ------------------------------------------ | --------------------- | ---------------- | ---- |
| showColorText  | 是否显示颜色文本                           | boolean               | true             |      |
| color(v-model) | 颜色值，可以是 16 进制形式或 rgb()、rgba() | string                | rgb(255,255,102) |      |
| disableAlpha   | 是否禁用透明度                             | boolean               | true             |      |
| colorFormat    | 颜色字符串输出格式                         | rgb\|hex              | rgb              |      |
| size           | 大小                                       | small\|default\|large | default          |      |
| showBorder     | 是否显示边框                               | boolean               | true             |      |
| addonBefore    | 前置标签                                   | string\|slot          |                  |      |
| colorStyle     | 颜色卡片样式                               | object                |                  |      |
| disableConfirm | 是否禁用确认框                             | boolean               | true             |      |

### 事件

| 事件名称 | 说明           | 回调参数                   | 版本 |
| -------- | -------------- | -------------------------- | ---- |
| change   | 输入变化时回调 | {hex,hex8,hsl,hsv,rgba,a\} |      |

:::
