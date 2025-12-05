# Flatten 压平分析

可用于模型和地形进行压平，显示压平后的效果。

> `<mapgis-3d-flatten></mapgis-3d-flatten>`

## 基本用法

<preview path="../../../../components/analysis3d/flatten/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数          | 说明                                           | 类型   | 默认值         | 版本 |
| ------------- | ---------------------------------------------- | ------ | -------------- | ---- |
| flattenHeight | 压平到指定高度，绝对海拔高度，单位米           | number | 0              |      |
| flattenMode   | 压平方式，global: 要素ID压平，vertex: 顶点压平 | string | global\|vertex |      |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| analysis   | 压平分析       |      |
| clearState | 清除状态和结果 |      |

:::
