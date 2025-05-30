# SceneMeasure

cesium量算，支持平面长度、平面面积、贴地长度、贴地面积、三角、坡度、方位角、角度量算。

> `<mapgis-scene-measure></mapgis-scene-measure>`

## 基本用法

<preview path="../../../../../components/scene/scene-measure/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数              | 说明                                                                                                                                                        | 类型        | 默认值                                                                                           | 版本 |
| ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------- | ------------------------------------------------------------------------------------------------ | ---- |
| measureItems      | 量算功能项，[{id,label,icon,unit,unitOptions,action}]，存在内置length、area功能项ID，对于外部功能项需要传入完整属性，对内置功能项只需要传入ID，action为函数 | array       |                                                                                                  |      |
| style             | 绘制样式                                                                                                                                                    | object      | {lineStyle:'solid',lineColor:'rgba(24,144,255,1)',lineWidth:2,fillColor:'rgba(24,144,255,0.3)'\} |      |
| isContinueDraw    | 连续绘制                                                                                                                                                    | true\|false | false                                                                                            |      |
| showRuntimeResult | 实时量算(仅贴地长度和贴地面积量算有效)                                                                                                                      | true\|false | true                                                                                             |      |
| isMultiple        | 显示多个量算结果(仅贴地长度、贴地面积、三角、坡度、方位角、角度量算有效)                                                                                    | true\|false | false                                                                                            |      |

### 方法

| 名称  | 描述                     | 版本 |
| ----- | ------------------------ | ---- |
| clear | 清除绘制内容以及量算结果 |      |

:::
