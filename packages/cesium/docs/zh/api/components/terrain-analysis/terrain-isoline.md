# TerrainIsoline 等值线分析

介绍。

> `<mapgis-3d-terrain-isoline></mapgis-3d-terrain-isoline>`

## 基本用法

<preview path="../../../../../components/terrain-analysis/terrain-isoline/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                      | 类型   | 默认值            | 版本 |
| --------------- | --------------------------------------------------------- | ------ | ----------------- | ---- |
| mode            | 显示模式，0：等值线显示；1：等值面显示；2、等值线和面显示 | number | 2                 |      |
| contourInterval | 等值线间距，单位米                                        | number | 150               |      |
| contourWidth    | 等高线宽度，取值[1,100]                                   | number | 2                 |      |
| contourColor    | 等值线颜色                                                | string | rgba(255,0,0,1.0) |      |
| heightColors    | 等值面高程色表，提供不同高程的颜色                        | array  | []                |      |

### 方法

| 名称     | 描述         | 版本 |
| -------- | ------------ | ---- |
| analysis | 等值线分析   |      |
| clear    | 清除分析结果 |      |

:::
