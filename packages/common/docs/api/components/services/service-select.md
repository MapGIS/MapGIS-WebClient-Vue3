# ServiceSelect 服务选择

MapGIS服务选择组件。

> `<mapgis-service-select></mapgis-service-select>`

## 基本用法

<preview path="../../../../components/services/service-select/examples/basic.vue"></preview>

## 传入服务基地址

<preview path="../../../../components/services/service-select/examples/rootServerUrl.vue"></preview>

## 传入服务基地址和服务类型

<preview path="../../../../components/services/service-select/examples/serviceType.vue"></preview>

:::api

## API

### 属性

| 参数              | 说明                                                         | 类型   | 默认值 | 版本 |
| ----------------- | ------------------------------------------------------------ | ------ | ------ | ---- |
| rootServerUrl     | 根目录服务地址。不传，组件会显示服务基地、token信息输入框。示例：`http://<ip>:<port>/igs/rest/services` | string |        |      |
| headers           | 请求头参数                                                   | object | null   |      |
| tokenKey          | tokenKey                                                     | string |        |      |
| tokenValue        | tokenValue                                                   | string |        |      |
| serviceType       | 服务类型，不传，组件会显示服务类型选择框                     | string | null   |      |
| layerType         | 图层类型，对应@mapgis/webclient-common里的LayerType；如果没有传serviceType，但传了layerType，组件内部会基于layerType找到对应的serviceType | string | null   |      |
| serviceNameKey    | 服务名关键字                                                 | string | null   |      |
| maxTagTextLength  | 最大显示的选择树节点标题长度                                 | number | 20     |      |
| dropdownMaxHeight | 选择器下拉框最大高度，单位像素                               | number | 300    |      |
| dropdownWidth     | 选择器下拉框宽度，单位像素                                   | number | null   |      |

### 事件

| 事件名称 | 说明         | 回调参数                                                                     | 版本 |
| -------- | ------------ | ---------------------------------------------------------------------------- | ---- |
| change   | 选择服务变化 | url对象\{protocol(服务类型),url,headers,tokenKey,tokenValue,tokenAttachType} |      |

:::
