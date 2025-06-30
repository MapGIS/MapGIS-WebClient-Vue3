# FeatureQuery 要素查询

对用户传入的或选择的待查询图层列表和交互式创建的查询几何，构建查询参数。

> `<mapgis-feature-query></mapgis-feature-query>`

## 基本用法

<preview path="../../../../components/query/feature-query/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数                 | 说明                                                                                                                                                                          | 类型                                    | 默认值                                                                                           | 版本 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------------------ | ---- |
| queryItems           | 查询功能项列表，[{id,label,icon,action}]，存在内置point、circle、rectangle、polyline、polygon功能项ID，对于外部功能项需要传入完整属性，对内置功能项只需要传入ID，action为函数 | object                                  |                                                                                                  |      |
| queryLayerSelectMode | 查询图层选择模式，all：查询全部图层；selected：查询选择图层                                                                                                                   | all\|selected                           | all                                                                                              |      |
| queryLayers          | 要查询的图层列表，如果为空，则允许用户选择要查询的图层列表                                                                                                                    | [QueryLayerParams[]](#querylayerparams) |                                                                                                  |      |
| geometry             | 查询几何                                                                                                                                                                      | object                                  |                                                                                                  |      |
| geometryVisible      | 是否显示查询区域                                                                                                                                                              | boolean                                 | true                                                                                             |      |
| continueDrawing      | 是否开启连续绘制                                                                                                                                                              | boolean                                 | true                                                                                             |      |
| queryDrawStyle       | 绘制样式                                                                                                                                                                      | object                                  | {lineStyle:'solid',lineColor:'rgba(24,144,255,1)',lineWidth:2,fillColor:'rgba(24,144,255,0.3)'\} |      |
| bufferDistance       | 缓冲距离，当查询类型为点和线时有效                                                                                                                                            | number                                  | 5                                                                                                |      |
| bufferUnit           | 缓冲单位，当查询类型为点和线时有效，可取值为像素、厘米、米、千米，默认为像素                                                                                                  | pixel\|centimeter\|meter\|kilometer     | pixel                                                                                            |      |
| config               | 查询配置                                                                                                                                                                      | slot                                    |                                                                                                  |      |

### 事件

| 事件名称          | 说明           | 回调参数                                                                                                            | 版本 |
| ----------------- | -------------- | ------------------------------------------------------------------------------------------------------------------- | ---- |
| itemChange        | 查询功能项变化 | itemId, item                                                                                                        |      |
| queryParamsChange | 查询参数变化   | {queryLayers: [QueryLayerParams[]](#querylayerparams), geometry, options: [QueryOtherOptions](#queryotheroptions)\} |      |
| clear             | 清除           |                                                                                                                     |      |

### 方法

| 名称                          | 描述                   | 版本 |
| ----------------------------- | ---------------------- | ---- |
| updateActiveQueryItem(itemId) | 更新激活的查询功能项   |      |
| updateGeometry(geometry)      | 更新查询几何           |      |
| query                         | 查询                   |      |
| clearState                    | 清除查询状态和查询结果 |      |

### QueryLayerParams

查询图层参数，支持用户直接传入查询图层列表，当同时存在layerId和sublayerId时，优先使用该参数。

```javascript
export interface QueryLayerParams {
  layer: object // layer对象，可以是webclient-common库的图层对象或者子图层对象
  geometry?: object // 查询几何，存在则采用该参数，不存在则采用公共的查询几何
  distance?: number // 查询距离，对点查询和线查询有效
  attributeFilter?: string // 属性过滤条件
  maxRecordCount?: number // 返回的最大记录数
  fieldList?: string[] // 返回的字段列表
  sublayers?: QueryLayerParams[] // 查询子图层列表
}
```

### QueryOtherOptions

查询其他选项

```javascript
export interface QueryOtherOptions {
}
```

:::
