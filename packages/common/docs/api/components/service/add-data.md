# AddData

支持通过url等方式将数据添加到地图视图中。

> `<mapgis-add-data></mapgis-add-data>`

> `<mapgis-add-data-url></mapgis-add-data-url>`

## 基本用法

<preview path="../../../../components/service/add-data/examples/basic.vue"></preview>

## 在线底图

<preview path="../../../../components/service/add-data/examples/basemap.vue"></preview>

:::api

## API

以下 API 为 AddData、AddDataUrl 共享的 API。

### 属性

| 参数                      | 说明                                                            | 类型        | 默认值 | 版本 |
| ------------------------- | --------------------------------------------------------------- | ----------- | ------ | ---- |
| serviceRootUrl            | 服务根地址，形如：`http(s)://<server>:<port>/igs/rest/services` | string      |        |      |
| serviceRootToken          | 服务根令牌                                                      | string      |        |      |
| serviceType               | 服务类型，来自于@mapgis/webclient-common中LayerType的常量值     | string      |        |      |
| showMode                  | 服务类型显示模式，可取值2D、3D、all                             | 2D\|3D\|all | all    |      |
| supportThirdPartyServices | 是否支持第三方服务，第三方服务无法从服务器选择，只能输入        | boolean     | true   |      |
| dropdownWidth             | 服务选择下拉框宽度，单位像素                                    | number      |        |      |

### 事件

| 事件名称 | 说明         | 回调参数                                | 版本 |
| -------- | ------------ | --------------------------------------- | ---- |
| add      | 数据添加完毕 | {[layerOptions](#layeroptions), layer\} |      |

## AddData 属性

| 参数             | 说明                 | 类型   | 默认值 | 版本 |
| ---------------- | -------------------- | ------ | ------ | ---- |
| defaultActiveKey | 默认激活的标签页key  | string | url    |      |
| beforeUrlTabs    | url标签之前的tab列表 | slot   |        |      |
| afterUrlTabs     | url标签之后的tab列表 | slot   |        |      |

### LayerOptions

```javascript
{
  title
  type
  url
  tokenKey
  tokenValue
  tokenAttachType
}
```

:::
