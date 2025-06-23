# AttributeTable

可用于图层属性的展示，支持单个图层和多个图层，并提供各类操作，支持扩展。

> `<mapgis-attribute-table></mapgis-attribute-table>`
>
> `<mapgis-attribute-table-list></mapgis-attribute-table-list>`
>
> `<mapgis-attribute-table-composer></mapgis-attribute-table-composer>`

## 基本用法

<preview path="../../../../components/query/attribute-table/examples/basic.vue"></preview>

## 图层列表

<preview path="../../../../components/query/attribute-table/examples/list.vue"></preview>

:::api

## API

### AttributeTable 属性

| 参数              | 说明                           | 类型                                                                            | 默认值                                                                                            | 版本 |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| layerParams       | 图层参数                       | [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams)   |                                                                                                   |      |
| queryOtherOptions | 其他查询选项                   | [QueryOtherOptions](/api/components/query/feature-query.html#queryotheroptions) |                                                                                                   |      |
| customMaxHeight   | 自定义属性表容器高度           | function                                                                        | tableElement => { return document.body.clientHeight - tableElement.getBoundingClientRect().top \} |      |
| closable          | 是否可关闭，默认不显示关闭按钮 | boolean                                                                         | false                                                                                             |      |

### AttributeTableList 属性

| 参数              | 说明                           | 类型                                                                            | 默认值                                                                                            | 版本 |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| layerParams       | 图层参数                       | [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams)   |                                                                                                   |      |
| queryOtherOptions | 其他查询选项                   | [QueryOtherOptions](/api/components/query/feature-query.html#queryotheroptions) |                                                                                                   |      |
| customMaxHeight   | 自定义属性表容器高度           | function                                                                        | tableElement => { return document.body.clientHeight - tableElement.getBoundingClientRect().top \} |      |
| closable          | 是否可关闭，默认不显示关闭按钮 | boolean                                                                         | false                                                                                             |

### AttributeTableComposer 属性

| 参数              | 说明                           | 类型                                                                            | 默认值                                                                                            | 版本 |
| ----------------- | ------------------------------ | ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- | ---- |
| layerParams       | 图层参数                       | [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams)   |                                                                                                   |      |
| layersParams      | 图层列表参数                   | [QueryLayerParams](/api/components/query/feature-query.html#querylayerparams)[] |                                                                                                   |      |
| queryOtherOptions | 其他查询选项                   | [QueryOtherOptions](/api/components/query/feature-query.html#queryotheroptions) |                                                                                                   |      |
| customMaxHeight   | 自定义属性表容器高度           | function                                                                        | tableElement => { return document.body.clientHeight - tableElement.getBoundingClientRect().top \} |      |
| closable          | 是否可关闭，默认不显示关闭按钮 | boolean                                                                         | false                                                                                             |

:::
