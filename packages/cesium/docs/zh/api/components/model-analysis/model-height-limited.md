# ModelHeightLimited 限高分析

介绍。

> `<mapgis-3d-model-height-limited></mapgis-3d-model-height-limited>`

## 基本用法

<preview path="../../../../../components/model-analysis/model-height-limited/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数         | 说明                       | 类型    | 默认值                | 版本 |
| ------------ | -------------------------- | ------- | --------------------- | ---- |
| height       | 限高高度，单位米           | number  | 80                    |      |
| limitedColor | 限高区域颜色               | string  | rgba(255,0,0,0.5)     |      |
| polygonColor | 限高区域辅助面颜色         | string  | rgba(255,255,255,0.5) |      |
| outline      | 是否显示限高区域辅助面边线 | boolean | false                 |      |

### 方法

| 名称         | 描述             | 版本 |
| ------------ | ---------------- | ---- |
| updateLayers | 更新分析图层列表 |      |
| analysis     | 限高分析         |      |
| clear        | 清除分析结果     |      |

:::
