# Viewshed 可视域分析

可用于显示从某个位置可以看到的整个区域。

> `<mapgis-3d-viewshed></mapgis-3d-viewshed>`

## 基本用法

<preview path="../../../../components/analysis3d/viewshed/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明                 | 类型   | 默认值                   | 版本 |
| ---------------- | -------------------- | ------ | ------------------------ | ---- |
| additionalHeight | 观察点的附加高度     | number | 1.8                      |      |
| horizontalAngle  | 观察点的水平视角范围 | number | 60                       |      |
| verticalAngle    | 观察点的垂直视角范围 | number | 60                       |      |
| visibleColor     | 可视颜色             | string | rgba(0, 255, 0, 1.0)     |      |
| invisibleColor   | 不可视颜色           | string | rgba(255, 0, 0, 1.0)     |      |
| hintLineColor    | 提示线颜色           | string | rgba(255, 255, 255, 1.0) |      |
| hintSurfaceColor | 提示面颜色           | string | rgba(79, 238, 215, 0.2)  |      |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| analysis   | 可视域分析     |      |
| clearState | 清除状态和结果 |      |

:::
