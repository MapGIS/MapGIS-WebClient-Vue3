# FlowField

介绍。

> `<mapgis-3d-flow-field></mapgis-3d-flow-field>`

## 基本用法

<preview path="../../../../components/simulation/flow-field/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数               | 说明                 | 类型   | 默认值 | 版本 |
| ------------------ | -------------------- | ------ | ------ | ---- |
| particlesNumber    | 最大粒子数           | number | 150000 | ---- |
| minParticlesNumber | 最大粒子数设置的下限 | number | 0      | ---- |
| maxParticlesNumber | 最大粒子数设置的上限 | number | 200000 | ---- |
| fadeOpacity        | 粒子拖尾透明度       | number | 95     | ---- |
| speedFactor        | 粒子速度因子         | number | 0.5    | ---- |
| lineWidth          | 粒子线宽             | number | 2      | ---- |

### 事件

| 事件名称 | 说明 | 回调参数 | 版本 |
| -------- | ---- | -------- | ---- |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| analysis   | 添加流场可视化 | ---- |
| clearState | 移除流场       | ---- |

:::
