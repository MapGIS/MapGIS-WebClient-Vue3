# InputNumberPanel 数字输入框面板

可通过面板展示数字输入框。

> `<mapgis-ui-input-number-panel></mapgis-ui-input-number-panel>`

## 基本用法

<preview path="../../../../../components/data-entry/input-number-panel/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明                                                                                                    | 类型                 | 默认值                | 版本 |
| -------------- | ------------------------------------------------------------------------------------------------------- | -------------------- | --------------------- | ---- |
| size           | 大小                                                                                                    | small\|medium\|large | medium                |      |
| label          | 标题                                                                                                    | string               |                       |      |
| value(v-model) | 数值                                                                                                    | number               | 0                     |      |
| tooltip        | 提示                                                                                                    | string               |                       |      |
| range          | 数字范围                                                                                                | array                | [-Infinity, Infinity] |      |
| rangeShow      | 是否显示数字范围                                                                                        | boolean              | true                  |      |
| step           | 滑动输入条步长                                                                                          | number               | 1                     |      |
| slider         | 是否显示滑动输入条                                                                                      | boolean              | true                  |      |
| labelCol       | 标签布局，同 \<Col\> 组件，设置 span offset 值，如 {span: 3, offset: 12\} 或 sm: {span: 3, offset: 12\} | object               | { span: 14 \}         |      |
| wrapperCol     | 需要为输入控件设置布局样式时，使用该属性，用法同 labelCol                                               | object               | { span: 10 \}         |      |
| panelStyle     | 面板样式                                                                                                | object               |                       |      |
| disabled       | 是否禁用                                                                                                | boolean              | false                 |      |
| isLabelBold    | 标题是否加粗                                                                                            | boolean              | false                 |      |
| addonAfter     | 带标签的 input，设置后置标签                                                                            | string\|slot         |                       |      |
| addonBefore    | 带标签的 input，设置前置标签                                                                            | string\|slot         |                       |      |

### 事件

| 事件名称 | 说明           | 回调参数 | 版本 |
| -------- | -------------- | -------- | ---- |
| change   | 变化时回调函数 | value    |      |

|
:::
