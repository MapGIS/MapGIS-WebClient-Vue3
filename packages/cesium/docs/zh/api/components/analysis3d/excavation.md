# Excavation 开挖分析

介绍。

> `<mapgis-3d-excavation></mapgis-3d-excavation>`

## 基本用法

<preview path="../../../../../components/analysis3d/excavation/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数                    | 说明                   | 类型   | 默认值 | 版本 |
| ----------------------- | ---------------------- | ------ | ------ | ---- |
| excavateDepth           | 开挖深度               | number | 500    |      |
| terrainGroundFillImages | 地形底面填充的纹理选项 | array  | [ ]    |      |
| terrainWallFillImages   | 地形侧边填充的纹理选项 | array  | [ ]    |      |
| modelFillImage          | 模型封边的纹理         | string | ''     |      |

### 方法

| 名称     | 描述         | 版本 |
| -------- | ------------ | ---- |
| analysis | 开挖分析     |      |
| clear    | 清除分析结果 |      |

:::
