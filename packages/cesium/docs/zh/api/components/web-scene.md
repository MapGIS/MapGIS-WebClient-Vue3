# WebScene 场景组件

介绍。

> `<mapgis-web-scene></mapgis-web-scene>`

## 基本用法

<preview path="../../../../components/web-scene/examples/basic.vue"></preview>

## 传入地图对象

<preview path="../../../../components/web-scene/examples/map.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明                                                             | 类型         | 默认值                                        | 版本 |
| ---------------- | ---------------------------------------------------------------- | ------------ | --------------------------------------------- | ---- |
| libPath          | Cesium.js 路径                                                   | string       |                                               |      |
| map              | 地图对象                                                         | map          | new Map()                                     |      |
| viewId           | 场景视图ID                                                       | string       | cesium-${('' + Math.random()).split('.')[1]\} |      |
| center           | 地图视图中心点                                                   | point\|array | new Point({ coordinates: [113, 30, 10000] \}) |      |
| scale            | 地图视图比例尺                                                   | number       |                                               |      |
| zoom             | 地图视图层级                                                     | number       |                                               |      |
| minZoom          | 最小层级                                                         | number       |                                               |      |
| maxZoom          | 最大层级                                                         | number       |                                               |      |
| extent           | 场景视图初始化时，跳转的范围，如果设置了就会跳转，不设置就不跳转 | extent       |                                               |      |
| extensionOptions | 初始化Cesium场景视图的额外参数                                   | object       | {}                                            |      |

### 事件

| 事件名称 | 说明                     | 回调参数                                                                | 版本 |
| -------- | ------------------------ | ----------------------------------------------------------------------- | ---- |
| load     | 场景视图组件加载完毕事件 | { zondy: zondy, Cesium: Cesium, viewer: Viewer, sceneView: SceneView \} |      |

###

| 名称      | 描述              | 版本 |
| --------- | ----------------- | ---- |
| zondy     | zondy命名空间     |      |
| Cesium    | Cesium命名空间    |      |
| viewer    | Cesium.Viewer对象 |      |
| sceneView | SceneView 对象    |      |

:::
