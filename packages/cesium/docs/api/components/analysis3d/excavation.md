# Excavation 开挖分析

可用于对地形和模型展示开挖效果。

> `<mapgis-3d-excavation></mapgis-3d-excavation>`

## 基本用法

<preview path="../../../../components/analysis3d/excavation/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数                    | 说明                                         | 类型   | 默认值 | 版本 |
| ----------------------- | -------------------------------------------- | ------ | ------ | ---- |
| excavateDepth           | 开挖深度                                     | number | 500    |      |
| terrainGroundFillImages | 地形底面填充的纹理选项，形如[{label, value}] | array  | [ ]    |      |
| terrainWallFillImages   | 地形剖面填充的纹理选项，形如[{label, value}] | array  | [ ]    |      |
| modelFillImages         | 模型封边的纹理选项，形如[{label, value}]     | array  | [ ]    |      |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| analysis   | 开挖分析       |      |
| clearState | 清除状态和结果 |      |

:::
