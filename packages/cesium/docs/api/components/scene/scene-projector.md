# SceneProjector 场景投放

可用于将图片和视频投放到场景中进行展示。

> `<mapgis-3d-scene-projector></mapgis-3d-scene-projector>`

## 基本用法

<preview path="../../../../components/scene/scene-projector/examples/basic.vue"></preview>

## 传入投放列表

<preview path="../../../../components/scene/scene-projector/examples/projected.vue"></preview>

:::api

## API

### 属性

| 参数                   | 说明                                     | 类型    | 默认值                                                 | 版本 |
| ---------------------- | ---------------------------------------- | ------- | ------------------------------------------------------ | ---- |
| projectors             | 投放列表，以图层分类                     | array   | []                                                     |      |
| defaultSelectedLayerId | 默认选择的图层ID                         | string  | ''                                                     |      |
| maxProjectedNum        | 最大处于投放状态的投放数量，超出后会提示 | number  | 10                                                     |      |
| disabledImageUrlInput  | 是否禁止输入图片地址                     | boolean | false                                                  |      |
| modelUrl               | 相机模型地址                             | string  | ''                                                     |      |
| modelOffset            | 相机模型偏移量                           | object  | { headingOffset: -90, pitchOffset: 0, rollOffset: 0 \} |      |
| modelScale             | 相机模型缩放比例                         | number  | 1                                                      |      |
| imageUpload            | 图片上传具名插槽                         | slot    |                                                        |      |

### 方法

| 名称                      | 描述                   | 版本 |
| ------------------------- | ---------------------- | ---- |
| getProjectors             | 获取投放列表           |      |
| getCurrentSelectedLayerId | 获取当前选中的图层ID   |      |
| clearState                | 清除投放状态           |      |
| clear                     | 清除投放状态和投放数据 |      |

:::
