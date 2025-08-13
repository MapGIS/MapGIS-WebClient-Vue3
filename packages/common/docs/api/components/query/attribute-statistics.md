# AttributeStatistics

对用户传入的待查询图层，进行属性统计展示。

> `<mapgis-attribute-statistics></mapgis-attribute-statistics>`

## 基本用法

<preview path="../../../../components/query/attribute-statistics/examples/basic.vue"></preview>

## 传入图层ID

<preview path="../../../../components/query/attribute-statistics/examples/layer.vue"></preview>

## 传入图层ID及初始化统计参数

<preview path="../../../../components/query/attribute-statistics/examples/statistics.vue"></preview>

:::api

## API

### 属性

| 参数                      | 说明                                                         | 类型                                      | 默认值                 | 版本 |
| ------------------------- | ------------------------------------------------------------ | ----------------------------------------- | ---------------------- | ---- |
| layer                     | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | zondy.layer.Layer \| zondy.layer.Sublayer |                        |      |
| layerId                   | 图层Id，传入图层Id来查找图层，监听属性                       | string                                    |                        |      |
| sublayerId                | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性         | string                                    |                        |      |
| statisticsFieldColorRange | 统计字段在echarts图表上的颜色显示区间                        | array                                     | ['#ff0000', '#0000ff'] |      |
| initGroupField            | 初始化分组字段                                               | string                                    |                        |      |
| initGroupMode             | 初始化分组模式                                               | string                                    |                        |      |
| initRangeNum              | 分组模式为分类分段时分段数量                                 | number                                    | 5                      |      |
| initStatisticsField       | 初始化统计字段                                               | array                                     | []                     |      |
| initStatisticsType        | 初始化统计方法                                               | zondy.enum.StatisticType                  |                        |      |

### 事件

### 方法

| 名称  | 描述         | 版本 |
| ----- | ------------ | ---- |
| clear | 清除统计结果 |      |

:::
