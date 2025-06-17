# ModelSetting 模型设置

可用户对模型进行设置。

> `<mapgis-3d-model-setting></mapgis-3d-model-setting>`

## 基本用法

<preview path="../../../../components/layer/model-setting/examples/basic.vue"></preview>

## 传入图层ID

<preview path="../../../../components/layer/model-setting/examples/id.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                                                 | 类型                                      | 默认值 | 版本 |
| ---------- | -------------------------------------------------------------------- | ----------------------------------------- | ------ | ---- |
| layer      | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | zondy.layer.Layer \| zondy.layer.Sublayer |        |      |
| layerId    | 图层Id，传入图层Id来查找图层，监听属性                               | string                                    |        |      |
| sublayerId | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性                 | string                                    |        |      |

### 事件

| 事件名称          | 说明                     | 回调参数                                                              | 版本 |
| ----------------- | ------------------------ | --------------------------------------------------------------------- | ---- |
| enableModelPopup  | 启用模型缓存拾取功能事件 | layerId: 图层Id<br>sublayerId:子图层Id<br>enableModelPopup: 是否启用  |      |
| enableModelSwitch | 启用多模态切换功能事件   | layerId: 图层Id<br>sublayerId:子图层Id<br>enableModelSwitch: 是否启用 |      |

### 方法

| 名称                           | 描述                     | 版本 |
| ------------------------------ | ------------------------ | ---- |
| changeMmaximumScreenSpaceError | 修改模型最大屏幕空间误差 |      |
| changeMaximumMemoryUsage       | 修改模型最大内存使用量   |      |
| changeModelShadowLight         | 修改模型阴影区亮度       |      |
| enableModelBoundingBox         | 是否开启模型外包盒       |      |
| enableModelCoordinateGrid      | 是否开启模型坐标网格     |      |
| changeModelCoordinateGridStyle | 修改模型坐标网风格       |      |

:::
