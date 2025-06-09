# AttributeQuery 属性查询

对用户传入的待查询图层，构建查询参数。

> `<mapgis-attribute-query></mapgis-attribute-query>`

## 基本用法

<preview path="../../../../../components/query/attribute-query/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明         | 类型   | 默认值 | 版本 |
| --------------- | ------------ | ------ | ------ | ---- |
| layerId         | 图层id       | string | ''     |      |
| sublayerId      | 子图层id     | string | ''     |      |
| layer           | layer对象    | object | null   |      |
| attributeFilter | 属性过滤条件 | string | ''     |      |

### 事件

| 事件名称          | 说明         | 回调参数      | 版本 |
| ----------------- | ------------ | ------------- | ---- |
| queryParamsChange | 查询参数变化 | layer,options |      |

### 方法

| 名称 | 描述 | 版本 |
| ---- | ---- | ---- |

:::
