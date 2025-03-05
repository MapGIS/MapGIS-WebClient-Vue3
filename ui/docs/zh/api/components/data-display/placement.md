# Placement 定位容器

可用于在父容器的指定位置放置需要的元素。

> `<mapgis-ui-placement></mapgis-ui-placement>`

## 基本用法

<preview path="../../../../../examples/src/previews/self-developed/data-display/Placement.vue"></preview>

:::api

## API

### 属性

| 参数     | 说明                                                                    | 类型                                                                                                                | 默认值       | 版本 |
| -------- | ----------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------- | ------------ | ---- |
| position | 位置                                                                    | top-right\|top-left\|bottom-right\|bottom-left\|top-center\|bottom-center\|center-right\|center-left\|center-center | bottom-right |      |
| offset   | 偏移，单位像素，数组结构，两个元素都是 number，[top&bottom, left&right] | array                                                                                                               |              |      |
| zIndex   | 层次顺序                                                                | number                                                                                                              |              |      |

:::
