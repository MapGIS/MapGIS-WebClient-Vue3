# LayerAttribute 图层属性

可用于展示图层的属性，对属性进行查看和编辑。

> `<mapgis-layer-attribute></mapgis-layer-attribute>`

## 基本用法

<preview path="../../../../../components/layer/layer-attribute/examples/basic.vue"></preview>

## 传入图层ID

<preview path="../../../../../components/layer/layer-attribute/examples/id.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                                                 | 类型                                      | 默认值 | 版本 |
| ---------- | -------------------------------------------------------------------- | ----------------------------------------- | ------ | ---- |
| layer      | 图层对象，可以是webclient-common库的图层对象或者子图层对象，监听属性 | zondy.layer.Layer \| zondy.layer.Sublayer |        |      |
| layerId    | 图层Id，传入图层Id来查找图层，监听属性                               | string                                    |        |      |
| sublayerId | 子图层Id，通过图层Id和子图层Id来查找子图层，监听属性                 | string                                    |        |      |

:::
