# Skyline 天际线分析

可用于显示从观察点出发所能看到地平线上的“最高轮廓”。

> `<mapgis-3d-skyline></mapgis-3d-skyline>`

## 基本用法

<preview path="../../../../components/analysis3d/skyline/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明               | 类型   | 默认值       | 版本 |
| ---------------- | ------------------ | ------ | ------------ | ---- |
| chartContainerId | 天际线2D图表容器ID | string | ''           |      |
| lineWidth        | 天际线宽度         | number | 2            |      |
| skylineColor     | 天际线颜色         | string | rgb(255,0,0) |      |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| analysis   | 天际线分析     |      |
| clearState | 清除状态和结果 |      |

:::
