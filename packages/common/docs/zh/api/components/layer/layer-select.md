# LayerSelect

介绍。

> `<mapgis-layer-select></mapgis-layer-select>`

## 基本用法

<preview path="../../../../../components/layer/layer-select/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数                     | 说明                       | 类型    | 默认值                    | 版本 |
| ------------------------ | -------------------------- | ------- | ------------------------- | ---- |
| geoView                  | 全局的view对象,区分二三维  | object  | {}                        |      |
| layerTypes               | 要筛选的图层类型           | array   | [m3dCache, cesium3DTiles] |      |
| sceneSubLayerTypes       | 要筛选的场景图层子图层类型 | array   | [ modelCache ]            |      |
| multiple                 | 是否是多选                 | boolean | true                      |      |
| height                   | select高度                 | number  | 300                       |      |
| maxTagCount              | 支持的最多显示的标签数量   | number  | 2                         |      |
| maxTagTextLength         | select高度                 | number  | 6                         |      |
| dropdownMatchSelectWidth | 下拉菜单是否和选择器同宽   | boolean | false                     |      |

### 事件

| 事件名称 | 说明           | 回调参数                      | 版本 |
| -------- | -------------- | ----------------------------- | ---- |
| change   | 选中树节点变化 | function(value, label, extra) | ---- |

### 方法

| 名称                  | 描述                       | 版本 |
| --------------------- | -------------------------- | ---- |
| getSelectInnerLayer() | 获取选中的图层的innerLayer | ---- |
| updateLayers()        | 更新分析图层列表           | ---- |

:::
