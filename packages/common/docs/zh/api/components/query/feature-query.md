# FeatureQuery 要素查询

对用户传入的或选择的待查询图层列表和交互式创建的查询几何，构建查询参数。

> `<mapgis-feature-query></mapgis-feature-query>`

## 基本用法

<preview path="../../../../../components/query/feature-query/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数                 | 说明                                                                                                                                                                          | 类型                                | 默认值                                                                                           | 版本 |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------------------ | ---- |
| queryItems           | 查询功能项列表，[{id,label,icon,action}]，存在内置point、circle、rectangle、polyline、polygon功能项ID，对于外部功能项需要传入完整属性，对内置功能项只需要传入ID，action为函数 | object                              |                                                                                                  |      |
| queryLayerSelectMode | 查询图层选择模式，all：查询全部图层；selected：查询选择图层                                                                                                                   | all\|selected                       | all                                                                                              |      |
| queryLayers          | 要查询的图层列表，如果为空，则允许用户选择要查询的图层列表                                                                                                                    | array                               |                                                                                                  |      |
| geometry             | 查询几何                                                                                                                                                                      | object                              |                                                                                                  |      |
| geometryVisible      | 是否显示查询区域                                                                                                                                                              | boolean                             | true                                                                                             |      |
| continueDrawing      | 是否开启连续绘制                                                                                                                                                              | boolean                             | true                                                                                             |      |
| style                | 绘制样式                                                                                                                                                                      | object                              | {lineStyle:'solid',lineColor:'rgba(24,144,255,1)',lineWidth:2,fillColor:'rgba(24,144,255,0.3)'\} |      |
| bufferDistance       | 缓冲距离，当查询类型为点和线时有效                                                                                                                                            | number                              | 5                                                                                                |      |
| bufferUnit           | 缓冲单位，当查询类型为点和线时有效，可取值为像素、厘米、米、千米，默认为像素                                                                                                  | pixel\|centimeter\|meter\|kilometer | pixel                                                                                            |      |
| config               | 查询配置                                                                                                                                                                      | slot                                |                                                                                                  |      |

### 事件

| 事件名称          | 说明           | 回调参数                  | 版本 |
| ----------------- | -------------- | ------------------------- | ---- |
| itemChange        | 查询功能项变化 | itemId, item              |      |
| queryParamsChange | 查询参数变化   | layers, geometry, options |      |
| clear             | 清除           |                           |      |

### 方法

| 名称                          | 描述                 | 版本 |
| ----------------------------- | -------------------- | ---- |
| updateActiveQueryItem(itemId) | 更新激活的查询功能项 |      |
| updateGeometry(geometry)      | 更新查询几何         |      |
| query                         | 查询                 |      |
| clear                         | 清除                 |      |

:::
