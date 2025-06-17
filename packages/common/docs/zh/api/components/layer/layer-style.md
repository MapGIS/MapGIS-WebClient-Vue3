# LayerStyle

介绍。

> `<mapgis-layer-style></mapgis-layer-style>`

## 基本用法

<preview path="../../../../../components/layer/layer-style/examples/basic.vue"></preview>

## 传入图层Id

<preview path="../../../../../components/layer/layer-style/examples/id.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                                                 | 类型                                                                                                                                                                       | 默认值 | 版本 |
| ---------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ---- |
| layer      | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | IGSFeatureLayer \| GeoJSONLayer \| WFSLayer \| M3DModelCacheLayer \| IGSMapImageSubLayer \|IGSVectorTileSubLayer \| ArcGISVectorTileSubLayer \| IGSSceneModelCacheSubLayer |        |      |
| layerId    | 图层Id，传入图层Id来查找图层，监听属性                               | String                                                                                                                                                                     |        |      |
| sublayerId | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性                 | String                                                                                                                                                                     |        |      |

### 事件

| 事件名称 | 说明 | 回调参数 | 版本 |
| -------- | ---- | -------- | ---- |

### 方法

| 名称 | 描述 | 版本 |
| ---- | ---- | ---- |

:::
