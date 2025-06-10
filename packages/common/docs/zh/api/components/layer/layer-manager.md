# LayerManager

介绍。

> `<mapgis-layer-manager></mapgis-layer-manager>`

## 基本用法

<preview path="../../../../../components/layer/layer-manager/examples/basic.vue"></preview>

:::api

## API

### 注入

| 参数      | 说明              | 类型      | 默认值 | 版本 |
| --------- | ----------------- | --------- | ------ | ---- |
| map       | 图层容器对象      | zondy.Map | 无     | ---- |
| viewState | 视图状态对象      | Object    | 无     | ---- |
| zondy     | zondy命名空间对象 | Object    | 无     | ---- |

### 属性

| 参数            | 说明                                                                                                                                                                                                   | 类型   | 默认值 | 版本 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------ | ---- |
| layerOpertions  | 图层操作列表配置，每一类图层都有自己的操作列表，可以通过此参数进行覆盖和扩展，形如[{Id,label,icon,action}]，对于外部命令需要传入完整属性，对内置命令只需要传入Id，action为函数，参数形如({})，监听属性 | Array  | 无     | ---- |
| layerTreeHeight | 图层树高度，设置高度有助于提升渲染性能，非监听属性                                                                                                                                                     | Number | 600    | ---- |

### 事件

| 事件名称                | 说明                 | 回调参数                                | 版本 |
| ----------------------- | -------------------- | --------------------------------------- | ---- |
| openModelTransformPanel | 打开模型变换面板事件 | layerId: 图层Id<br>sublayerId: 子图层Id | ---- |
| openModelSettingPanel   | 打开模型设置板面事件 | layerId: 图层Id<br>sublayerId: 子图层Id | ---- |
| openModelStretchPanel   | 打开模型拉伸面板事件 | layerId: 图层Id<br>sublayerId: 子图层Id | ---- |

:::
