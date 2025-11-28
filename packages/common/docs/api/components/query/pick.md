# Pick 拾取

支持对MapGIS地图服务、MapGIS要素服务、MapGIS影像服务、模型缓存服务(场景服务只支持IGSSceneSubM3DCache类型的子图层)、ArcGIS地图服务的要素拾取。

> `<mapgis-pick></mapgis-pick>`

## 基本用法

<preview path="../../../../components/query/pick/examples/basic.vue"></preview>

## 关联查询

<preview path="../../../../components/query/pick/examples/relate.vue"></preview>

:::api

## API

### 属性

| 参数               | 说明                                                                                                                                                       | 类型                                                                            | 默认值 | 版本 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------ | ---- |
| enablePick         | 是否开启拾取                                                                                                                                               | boolean                                                                         | true   |      |
| enablePickLayers   | 开启拾取的图层对象列表，可以是webclient-common库的图层对象或者子图层对象，监听属性，enablePickLayers和enbalePickLayerIds同时存在时优先使用enablePickLayers | array<zondy.layer.Layer \|zondy.layer.Sublayer>                                 | []     |      |
| enbalePickLayerIds | 开启拾取的图层对象id列表，webclient-common库的图层对象或者子图层对象，监听属性                                                                             | [PickLayerId[]](#picklayerid)                                                   | []     |      |
| bufferDistance     | 缓冲距离                                                                                                                                                   | number                                                                          | 1      |      |
| bufferUnit         | 缓冲单位，当查询类型为点和线时有效，可取值为像素、厘米、米、千米，默认为像素                                                                               | pixel\|centimeter\|meter\|kilometer                                             | pixel  |      |
| showPickHighlight  | 是否开启拾取高亮效果                                                                                                                                       | boolean                                                                         | true   |      |
| showPickPopup      | 是否开启拾取气泡框                                                                                                                                         | boolean                                                                         | true   |      |
| pickShowStyle      | 拾取显示样式                                                                                                                                               | [QueryShowStyle](/api/components/query/feature-query.html#queryshowstyle)       |        |      |
| queryResult        | 属性表查询结果控制参数                                                                                                                                     | [QueryResultParams](/api/components/query/feature-query.html#queryresultparams) |        |      |

### 事件

| 事件名称          | 说明                   | 回调参数                                                                                          | 版本 |
| ----------------- | ---------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| pickLayers        | 视图上可进行拾取的图层 | array<zondy.layer.Layer>                                                                          |      |
| pickInfo          | 拾取信息               | {displayOptions:[ DisplayOption[]](#displayoption), displayOptionsTree: Array }                   |      |
| beforePopupOpen   | 打开拾取弹窗前         | { displayOptions, feature, popupOptions: { component, anchor, nameWidth, valueWidth, prevent } \} |      |
| afterPopupClosed  | 关闭拾取弹窗后         |                                                                                                   |      |
| queryParamsChange | 属性表查询参数变化     | { queryParams： [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams)[]}  |      |

### 方法

| 名称       | 描述                   | 版本 |
| ---------- | ---------------------- | ---- |
| clearState | 清除查询状态和查询结果 |      |

### PickLayerId

开启拾取的图层图层对象id列表参数

```javascript
export interface PickLayerId {
  layerId: string
  sublayerIds?: string[]
}
```

### DisplayOption

拾取结果展示参数

```javascript
export interface DisplayOption {
  id?: string // 唯一id值
  key?: string // 唯一key值
  title?: string // 标题名
  graphic?: any // feature对象
  layer?: any // layer对象
  attributes?: any // 拾取结果的属性信息
  showAttributeTable?: boolean // 是否展示属性表按钮
  showZoomIn?: boolean // 是否展示缩放至按钮
  isLeaf?: boolean // 是否为展示信息的节点
}
```

:::
