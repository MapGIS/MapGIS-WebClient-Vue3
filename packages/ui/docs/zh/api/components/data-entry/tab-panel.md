# TabPanel 选项面板

可用于不同选项下面板的切换。

> `<mapgis-ui-tab-panel></mapgis-ui-tab-panel>`

## 基本用法

<preview path="../../../../../components/data-entry/tab-panel/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数      | 说明                                                                              | 类型   | 默认值 | 版本 |
| --------- | --------------------------------------------------------------------------------- | ------ | ------ | ---- |
| tabs      | 选项列表，形如[{key,title,icon\}]，其中icon支持 SVG、Base64、URL、MapGIS Iconfont | array  | []     |      |
| activeKey | 当前激活选项面板的 key                                                            | string | ''     |      |

### 事件

| 事件名称 | 说明                          | 回调参数 | 版本 |
| -------- | ----------------------------- | -------- | ---- |
| change   | 选项变化时回调，参数为tab对象 | tab      |      |

:::
