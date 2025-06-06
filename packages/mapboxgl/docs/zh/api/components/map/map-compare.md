# MapCompare

介绍。

> `<mapgis-map-compare></mapgis-map-compare>`

## 基本用法

<preview path="../../../../../components/map/map-compare/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                                                                                                              | 类型                   | 默认值   | 版本 |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------- | -------- | ---- |
| checkedLayerIds | 参与卷帘图层的id集合                                                                                                                              | array                  |          |      |
| mode            | 卷帘模式                                                                                                                                          | vertical \| horizontal | vertical |
| direction       | 屏蔽方向,值为1和2,当卷帘模式为'vertical'(左右结构)时,1表示屏蔽左侧,2表示屏蔽右侧;当卷帘模式为'horizontal'(上下结构)时,1表示屏蔽上侧,2表示屏蔽下侧 | number                 | 1        |      |

### 方法

| 名称  | 描述         | 版本 |
| ----- | ------------ | ---- |
| clear | 清除卷帘效果 |      |

:::
