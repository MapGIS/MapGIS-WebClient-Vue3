# ColorCheckbox 颜色多选框

颜色多选框，用于在一组颜色可选项中进行多项选择，也可以单独使用表示两种状态之间的切换。

> `<mapgis-ui-color-checkbox></mapgis-ui-color-checkbox>`

## 基本用法

<preview path="../../../../../examples/src/previews/self-developed/data-entry/ColorCheckbox.vue"></preview>

:::api

## API

### ColorCheckbox

| 参数    | 说明               | 类型           | 默认值 | 版本 |
| ------- | ------------------ | -------------- | ------ | ---- |
| color   | 颜色               | string         |        |      |
| value   | 颜色选中后对应的值 | string\|number |        |      |
| checked | 指定当前是否选中   | boolean        | false  |      |

### ColorCheckbox 事件

| 事件名称 | 说明           | 回调参数                 | 版本 |
| -------- | -------------- | ------------------------ | ---- |
| change   | 变化时回调函数 | {value, color, checked\} |      |

### ColorCheckbox.Group

| 参数          | 说明           | 类型    | 默认值 | 版本 |
| ------------- | -------------- | ------- | ------ | ---- |
| defaultValues | 默认选中的选项 | array   | []     |      |
| multiple      | 是否多选       | boolean | false  |      |

### ColorCheckbox.Group 事件

| 事件名称 | 说明           | 回调参数       | 版本 |
| -------- | -------------- | -------------- | ---- |
| change   | 变化时回调函数 | values, colors |      |

:::
