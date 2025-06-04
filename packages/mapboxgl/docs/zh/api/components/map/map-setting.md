# MapSetting

介绍。

> `<mapgis-map-setting></mapgis-map-setting>`

## 基本用法

<preview path="../../../../../components/map/map-setting/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数        | 说明             | 类型                                                 | 默认值                   | 版本 |
| ----------- | ---------------- | ---------------------------------------------------- | ------------------------ | ---- |
| compass     | 是否显示罗盘控件 | boolean                                              | false                    |      |
| zoom        | 是否显示缩放控件 | boolean                                              | false                    |      |
| statusbar   | 是否显示状态栏   | boolean                                              | true                     |      |
| navPosition | 控件显示的位置   | top-left \| top-right \| bottom-left \| bottom-right | bottom-right             |      |
| navOffset   | 控件偏移的距离   | object                                               | {bottom: 30, right: 20\} |      |

### 事件

| 事件名称 | 说明 | 回调参数 | 版本 |
| -------- | ---- | -------- | ---- |

### 方法

| 名称                  | 描述                                                           | 版本 |
| --------------------- | -------------------------------------------------------------- | ---- |
| setSettingConfig({\}) | 设置场景参数，参数是一个对象，里面的属性与组件的属性名完全一致 |      |
| getSettingConfig()    | 获取场景参数                                                   |      |

:::
