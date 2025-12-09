# ExportFileModal 导出文件对话框

导出文件对话框，可用于指定文件格式的选择导出。

> `<mapgis-ui-export-file></mapgis-ui-export-file>`

## 基本用法

<preview path="../../../../components/data-entry/export-file-modal/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                         | 类型    | 默认值 | 版本 |
| ---------- | -------------------------------------------- | ------- | ------ | ---- |
| visible    | 对话框是否可见                               | boolean | false  |      |
| title      | 标题                                         | string  |        |      |
| fileTypes  | 可选择的导出文件类型，形如['type1', 'type2'] | array   | []     |      |
| fileName   | 默认的导出文件名                             | string  |        |      |
| fileType   | 默认的导出文件类型                           | string  | shp    |      |
| okText     | ok按钮文本                                   | string  | 确定   |      |
| cancelText | cancel按钮文本                               | string  | 取消   |      |

### 事件

| 事件名称 | 说明                                 | 回调参数              | 版本 |
| -------- | ------------------------------------ | --------------------- | ---- |
| ok       | 点击确定回调                         | {fileName, fileType\} |      |
| cancel   | 点击遮罩层或右上角叉或取消按钮的回调 |                       |      |

:::
