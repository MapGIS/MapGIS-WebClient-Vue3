# BasemapManager 底图管理

可用于往地图中添加底图图层。

> `<mapgis-basemap-manager></mapgis-basemap-manager>`

## 基本用法

<preview path="../../../../../components/layer/basemap-manager/examples/basic.vue"></preview>

## 单底图模式

<preview path="../../../../../components/layer/basemap-manager/examples/single.vue"></preview>

## 索引底图

索引底图来自于底图列表，始终添加在最上面，可看到湖北省底图一直在天地图上面

<preview path="../../../../../components/layer/basemap-manager/examples/index.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明                                                             | 类型    | 默认值 | 版本 |
| -------------- | ---------------------------------------------------------------- | ------- | ------ | ---- |
| basemapList    | 底图列表                                                         | array   | []     |      |
| indexBasemapId | 索引底图标识，与底图列表中其中一项的id保持一致，始终添加在最上面 | string  | ''     |      |
| singleMode     | 单底图模式                                                       | boolean | false  |      |
| show           | 显示底图                                                         | boolean | true   |      |

### 方法

| 名称           | 描述             | 版本 |
| -------------- | ---------------- | ---- |
| getBasemapList | 获取当前底图列表 |      |

:::
