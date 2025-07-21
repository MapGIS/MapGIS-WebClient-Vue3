# LayerManager 图层管理

可用于管理地图中的图层。

> `<mapgis-layer-manager></mapgis-layer-manager>`

## 基本用法

<preview path="../../../../components/layer/layer-manager/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                                                                                                                                                                                                                                                | 类型   | 默认值 | 版本 |
| --------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------ | ------ | ---- |
| layerOperations | 图层操作列表配置，每一类图层都有自己的操作列表，可以通过此参数进行覆盖和扩展，形如[{id,label,tip,icon,action,mode,supportedOriginLayerTypes,component}]，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，component为组件，当id为divider时，表示分割线，监听属性 | object |        |      |
| layerTreeHeight | 图层树高度，设置高度有助于提升渲染性能，非监听属性                                                                                                                                                                                                                                  | number | 600    |      |

:::
