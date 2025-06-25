# TerrainSlope 坡度坡向分析

可用于显示坡度坡向信息。

> `<mapgis-3d-terrain-slope></mapgis-3d-terrain-slope>`

## 基本用法

<preview path="../../../../components/terrain-analysis/terrain-slope/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明                                                                  | 类型    | 默认值 | 版本 |
| ---------------- | --------------------------------------------------------------------- | ------- | ------ | ---- |
| mode             | 显示模式，0：坡度面显示；1、坡向箭头显示；2、坡度面和坡向箭头显示     | number  | 2      |      |
| slopeColors      | 坡度色表，提供0-90度的不同坡度范围的颜色，形如：[{min, max, config\}] | array   | []     |      |
| gradual          | 坡度面颜色是否有渐变效果                                              | boolean | true   |      |
| slopeArrowRepeat | 箭头密度，x,y方向上的重复次数，取值范围 [1, 100]                      | number  | 10     |      |

### 方法

| 名称       | 描述         | 版本 |
| ---------- | ------------ | ---- |
| analysis   | 坡度坡向分析 |      |
| clearState | 清除分析结果 |      |

:::
