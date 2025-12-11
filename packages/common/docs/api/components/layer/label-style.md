# LabelStyle 注记样式

可用于配置注记样式，支持MapGIS 场景服务注记子图层、MapGIS 要素图层、GeoJSON 图层。

> `<mapgis-label-style></mapgis-label-style>`

## 基本用法

<preview path="../../../../components/layer/label-style/examples/basic.vue"></preview>

## 要素服务

<preview path="../../../../components/layer/label-style/examples/feature.vue"></preview>

## GeoJSON

<preview path="../../../../components/layer/label-style/examples/geojson.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明                                                                 | 类型                                                     | 默认值 | 版本 |
| -------------- | -------------------------------------------------------------------- | -------------------------------------------------------- | ------ | ---- |
| layer          | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | IGSFeatureLayer \| GeoJSONLayer \| IGSSceneLabelSubLayer |        |      |
| layerId        | 图层Id，传入图层Id来查找图层，监听属性                               | string                                                   |        |      |
| sublayerId     | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性                 | string                                                   |        |      |
| hasFormWrapper | 是否采用form包装                                                     | boolean                                                  | true   |      |
| showLayerName  | 是否显示图层名称                                                     | boolean                                                  | true   |      |

### 事件

| 事件名称 | 说明         | 回调参数                       | 版本 |
| -------- | ------------ | ------------------------------ | ---- |
| change   | 注记样式变化 | {labelsVisible, labelingInfo\} |      |

:::
