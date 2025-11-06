# AddData

添加数据组件，支持通过url添加服务到地图视图中，和通过上传文件添加数据到地图视图中。

> `<mapgis-add-data></mapgis-add-data>`

## 基本用法

<preview path="../../../../components/services/add-data/examples/basic.vue"></preview>

## 自定义工具项

<preview path="../../../../components/services/add-data/examples/customTool.vue"></preview>

## 添加自定义服务

<preview path="../../../../components/services/add-data/examples/customService.vue"></preview>

## 自定义上传文件

<preview path="../../../../components/services/add-data/examples/customFile.vue"></preview>

:::api

## API

### 属性

| 参数      | 说明                                                                            | 类型                    | 默认值 | 版本   |
| --------- | ------------------------------------------------------------------------------- | ----------------------- | ------ | ------ |
| dataList  | 数据列表                                                                        | [DataItem[]](#dataitem) | null   | ------ |
| fileItems | 文件类型项集合，文件类型的扩展，内置默认项[defaultFileItems](#defaultfileitems) | [FileItem[]](#fileitem) | null   | ------ |

### 事件

| 事件名称          | 说明                                      | 回调参数                                                                                                                                                                   | 版本 |
| ----------------- | ----------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| addCustomLayer    | 添加自定义图层(common中无对应的LayerType) | [DataItem[]](#dataitem)                                                                                                                                                    |      |
| removeCustomLayer | 移除自定义图层(common中无对应的LayerType) | [DataItem[]](#dataitem)                                                                                                                                                    |      |
| customFileInfo    | 给出上传自定义文件参数配置                | 文件参数配置:\{ type(文件类型，必须),url(文件地址，可选),title(文件标题，可选), tokenKey(token键名，可选), tokenValue(token值，可选),tokenPosition(token附加位置，可选) \} |      |

### 方法

| 名称             | 描述                                                                                                                                                                                                            | 版本 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---- |
| getDataList      | 获取数据列表                                                                                                                                                                                                    |      |
| addCustomService | 添加自定义服务，传入参数\{ value, label \}                                                                                                                                                                      |      |
| setFileParams    | 用于上传自定义文件后，设置文件参数配置，传入参数：\{ type(文件类型，必须),url(文件地址，必须),title(文件标题，可选), tokenKey(token键名，可选), tokenValue(token值，可选),tokenPosition(token附加位置，可选) \} |      |

### DataItem

数据列表项

```javascript
export interface DataItem {
  id?: string // id,唯一标识符
  type: string // 数据类型
  tokenKey?: string // tokenKey
  tokenValue?: string // tokenValue
  tokenPosition?: TokenAttachType // token位置
  url: string // 数据地址
  title: string // 标题
  visible?: boolean // 是否可见
  editable?: boolean // 是否可编辑
}
```

### FileItem

文件类型项

```javascript
export interface FileItem {
  id: string // id
  label?: string // 标题
  accept?: string // 接受的文件类型
}
```

### defaultFileItems

```javascript
// 默认支持的文件类型配置
const defaultFileItems = [
  {
    id: '6X',
    label: 'MapGIS 6X file',
    accept: '.wp,.wt,.wl'
  },
  {
    id: 'SHP',
    label: 'Esri Shapefile',
    accept: '.zip'
  },
  {
    id: 'TIF',
    label: 'GeoTIFF数据',
    accept: '.tif,.tiff,.ovr'
  }
]
```

### 内置的服务类型

```javascript
state.serviceTypeOptions = [
  { value: LayerType.IGSMapImage, label: 'MapGIS地图服务' }, // IGServer REST地图服务，包括瓦片服务接口
  { value: LayerType.IGSTile, label: 'MapGIS瓦片服务' }, // IGServer REST栅格瓦片服务，仅支持通过瓦片文件或mongo发布的形式
  { value: LayerType.IGSFeature, label: 'MapGIS要素服务' }, // IGServer REST要素服务
  { value: LayerType.IGSVectorTile, label: '矢量瓦片服务' }, // IGServer REST矢量瓦片服务
  { value: LayerType.WMS, label: 'OGC WMS服务' }, // OGC服务类别
  { value: LayerType.WFS, label: 'OGC WFS服务' },
  { value: LayerType.WMTS, label: 'OGC WMTS服务' },
  { value: LayerType.ArcGISMapImage, label: 'ArcGIS地图服务' }, // ArcGIS Rest地图服务协议
  { value: LayerType.ArcGISVectorTile, label: 'ArcGIS矢量瓦片服务' }, // ArcGIS Rest矢量瓦片服务
  { value: LayerType.IGSScene, label: 'MapGIS场景服务' }, // IGServer REST场景服务
  { value: LayerType.M3DModelCache, label: 'M3D模型缓存服务' }, // IGServer REST三维缓存服务
  { value: LayerType.cesium3DTilesModelCache, label: '3DTiles服务' }, // IGServer REST 3DTiles服务
  { value: LayerType.terrain, label: 'MapGIS地形服务' }, // IGServer REST地形服务
  { value: LayerType.webTile, label: '互联网瓦片服务' }, // 互联网瓦片服务
  { value: LayerType.GeoJSON, label: 'GEOJSON' } // GeoJSON服务
]
```

:::
