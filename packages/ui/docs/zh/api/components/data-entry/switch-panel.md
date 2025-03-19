# SwitchPanel 开关面板

可用于展示可开关的信息或更多信息。

> `<mapgis-ui-switch-panel></mapgis-ui-switch-panel>`

## 基本用法

<preview path="../../../../../components/data-entry/switch-panel/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明                                                                                                    | 类型                         | 默认值        | 版本 |
| ---------------- | ------------------------------------------------------------------------------------------------------- | ---------------------------- | ------------- | ---- |
| size             | 大小                                                                                                    | small\|default               | default       |      |
| label            | 标题                                                                                                    | String                       |               |      |
| showLabel        | 是否显示标题                                                                                            | boolean                      | true          |      |
| tooltip          | 提示                                                                                                    | string                       |               |      |
| checked(v-model) | 开关状态                                                                                                | boolean                      | false         |      |
| hasTopMargin     | 是否有上边距                                                                                            | boolean                      | false         |      |
| hasBottomMargin  | 是否有下边距                                                                                            | boolean                      | false         |      |
| isTitleBold      | 标题是否加粗                                                                                            | boolean                      | true          |      |
| layout           | 表单布局类型（表单显示在默认插槽）                                                                      | horizontal\|vertical\|inline | vertical      |      |
| labelCol         | 标签布局，同 \<Col\> 组件，设置 span offset 值，如 {span: 3, offset: 12\} 或 sm: {span: 3, offset: 12\} | object                       | { span: 7 \}  |      |
| wrapperCol       | 需要为输入控件设置布局样式时，使用该属性，用法同 labelCol                                               | object                       | { span: 17 \} |      |
| colon            | 是否显示冒号                                                                                            | boolean                      | false         |      |
| height           | 表单高度                                                                                                | string                       | fit-content   |      |

### 事件

:::
