# BasicMeasure

介绍。

> `<mapgis-basic-measure></mapgis-basic-measure>`

## 基本用法

<preview path="../../../../../components/view/basic-measure/examples/basic.vue"></preview>

:::api

## API

### 属性

**inject**

| 参数 | 说明     | 类型   | 版本 |
| ---- | -------- | ------ | ---- |
| view | 视图对象 | object |      |

**props**

| 参数         | 说明                                                     | 类型                          | 默认值 | 版本 |
| ------------ | -------------------------------------------------------- | ----------------------------- | ------ | ---- |
| engine       | 当前引擎                                                 | cesium \| mapboxgl \| leaflet | cesium |      |
| measureItems | 测量功能项,[{id,label,icon,unit,unitOptions,action}]     | array                         |        |      |
| extensions   | 扩展测量功能项,[{id,label,icon,unit,unitOptions,action}] | array                         |        |      |
| style        | 绘制样式                                                 | object                        |        |      |

```plain
style样式涉及到点、线、面、字体
示例：
{
  fontFamily：'华文行楷', // 字体名
  fontSize:14,          // 字体大小
  textColor：'#FF0066', // 字体颜色
  lineStyle:'solid',    // 线样式
  lineColor:'#FF0000',  // 线颜色
  lineWidth:2,          // 线宽度
  fillColor:'#FFFF0080'  // 面填充颜色
}

// 测量功能项，extensions格式与measureItems保持一致
measureItems: [
 {
   id: 'length',
   label: '长度',
   icon: 'mapgis-ruler',
   unit：LinearUnits.squareMeters，
   unitOptions: [{ label: '米', value: 'meters' },...]
   action: enableLengthMeasure
 },
 {
   id: 'area',
   label: '面积',
   icon: 'mapgis-area',
   unit：AreaUnits.squareMeters，
   unitOptions: [{ label: '平方米', value: 'square-meters' },...]
   action: enableAreaMeasure
 }
]
```

### 事件

| 事件名称      | 说明                  | 回调参数                                                                   | 版本 |
| ------------- | --------------------- | -------------------------------------------------------------------------- | ---- |
| measureResult | 量算 结束后发送该事件 | 量算 结果，array类型，[ { label: '平面长度', value: 123, unit: '米' },...] |      |

### 方法

| 名称  | 描述                     | 版本 |
| ----- | ------------------------ | ---- |
| clear | 清除绘制内容以及量算结果 |      |

:::
