# TerrainIsoline 等值线分析

可用于显示地形等值线。

> `<mapgis-3d-terrain-isoline></mapgis-3d-terrain-isoline>`

## 基本用法

<preview path="../../../../components/terrain-analysis/terrain-isoline/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                            | 类型   | 默认值            | 版本 |
| --------------- | --------------------------------------------------------------- | ------ | ----------------- | ---- |
| mode            | 显示模式，0：等高线显示；1：等高面显示；2、等高线和面显示       | number | 2                 |      |
| contourInterval | 等高线间距，单位米                                              | number | 150               |      |
| contourWidth    | 等高线宽度，取值[1,100]                                         | number | 2                 |      |
| contourColor    | 等高线颜色                                                      | string | rgba(255,0,0,1.0) |      |
| surfaceAlpha    | 等高面透明度，取值[0.0,1.0]                                     | number | 0.8               |      |
| heightColors    | 等高面高程色表，提供不同高程的颜色，形如：[{min, max, config\}] | array  | []                |      |

### 方法

| 名称       | 描述         | 版本 |
| ---------- | ------------ | ---- |
| analysis   | 等值线分析   |      |
| clearState | 清除分析结果 |      |

:::
