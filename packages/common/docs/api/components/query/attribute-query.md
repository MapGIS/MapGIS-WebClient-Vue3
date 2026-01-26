# AttributeQuery 属性查询

对用户传入的待查询图层，构建查询参数。

> `<mapgis-attribute-query></mapgis-attribute-query>`

## 基本用法

<preview path="../../../../components/query/attribute-query/examples/basic.vue"></preview>

## 传入图层ID

<preview path="../../../../components/query/attribute-query/examples/layer.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                                 | 类型                                                                            | 默认值 | 版本 |
| --------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------- | ------ | ---- |
| layer           | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | zondy.layer.Layer \| zondy.layer.Sublayer                                       |        |      |
| layerId         | 图层Id，传入图层Id来查找图层，监听属性                               | string                                                                          |        |      |
| sublayerId      | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性                 | string                                                                          |        |      |
| attributeFilter | 属性过滤条件                                                         | string                                                                          | ''     |      |
| featureIds | 要素id过滤条件 | number[] | [] | |
| layerQueryOptions | 查询参数 | [LayerQueryOptions](/api/components/query/feature-query.html#layerqueryoptions) |  | |
| showAttributeSearchType | 是否显示属性过滤查询方式 | boolean | false | |
| fieldList       | 返回的字段列表                                                       | string[]                                                                        |        |      |
| queryShowStyle  | 查询结果显示样式                                                     | [QueryShowStyle](/api/components/query/feature-query.html#queryshowstyle)       |        |      |
| queryResult     | 查询结果控制参数                                                     | [QueryResultParams](/api/components/query/feature-query.html#queryresultparams) |||

### 事件

| 事件名称          | 说明         | 回调参数                                                                                                                                                                               | 版本 |
| ----------------- | ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| queryParamsChange | 查询参数变化 | {queryLayer: [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams), options: [QueryOtherOptions](/api/components/query/feature-query.html#queryotheroptions)\} |      |

### 方法

| 名称       | 描述                   | 版本 |
| ---------- | ---------------------- | ---- |
| clearState | 清除查询状态和查询结果 |      |

:::
