# FlowField 流场可视化

支持风场等流场数据的动态可视化。

> `<mapgis-3d-flow-field></mapgis-3d-flow-field>`

## 基本用法

<preview path="../../../../components/simulation/flow-field/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数               | 说明                 | 类型   | 默认值 | 版本 |
| ------------------ | -------------------- | ------ | ------ | ---- |
| serviceUrl         | 服务地址             | string |        |      |
| particlesNumber    | 最大粒子数           | number | 150000 |      |
| minParticlesNumber | 最大粒子数设置的下限 | number | 0      |      |
| maxParticlesNumber | 最大粒子数设置的上限 | number | 200000 |      |
| fadeOpacity        | 粒子拖尾透明度       | number | 0.95   |      |
| speedFactor        | 粒子速度因子         | number | 0.5    |      |
| lineWidth          | 粒子线宽             | number | 2      |      |

### 方法

| 名称       | 描述           | 版本 |
| ---------- | -------------- | ---- |
| add        | 添加流场可视化 |      |
| clearState | 移除流场       |      |

:::
