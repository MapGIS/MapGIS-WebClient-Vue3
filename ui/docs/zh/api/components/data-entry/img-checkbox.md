# ImgCheckbox 图片多选框

图片多选框，用于在一组图片可选项中进行多项选择，也可以单独使用表示两种状态之间的切换。

> `<mapgis-ui-img-checkbox></mapgis-ui-img-checkbox>`

## 基本用法

<preview path="../../../../../examples/src/previews/self-developed/data-entry/ImgCheckbox.vue"></preview>

:::api

## API

### ImgCheckbox

| 参数    | 说明             | 类型    | 默认值 | 版本 |
| ------- | ---------------- | ------- | ------ | ---- |
| img     | 图片 URL         | string  |        |      |
| value   | 值，用于组       | string  |        |      |
| title   | 图片标题         | string  |        |      |
| checked | 指定当前是否选中 | boolean | false  |      |

### ImgCheckbox 事件

| 事件名称 | 说明           | 回调参数         | 版本 |
| -------- | -------------- | ---------------- | ---- |
| change   | 变化时回调函数 | {value,checked\} |      |

### ImgCheckbox.Group

| 参数          | 说明           | 类型    | 默认值 | 版本 |
| ------------- | -------------- | ------- | ------ | ---- |
| multiple      | 是否多选       | boolean | false  |      |
| defaultValues | 默认选中的选项 | array   | []     |      |

### ImgCheckbox.Group 事件

| 事件名称 | 说明           | 回调参数 | 版本 |
| -------- | -------------- | -------- | ---- |
| change   | 变化时回调函数 | values   |      |

:::
