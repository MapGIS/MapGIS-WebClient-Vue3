# SceneViewpointManager 视点管理

介绍。

> `<mapgis-3d-scene-viewpoint-manager></mapgis-3d-scene-viewpoint-manager>`

## 基本用法

<preview path="../../../../../components/scene/scene-viewpoint-manager/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数          | 说明                                                                                                                                                                    | 类型  | 默认值                                         | 版本 |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----- | ---------------------------------------------- | ---- |
| groupCommands | 视点组命令列表，形如[{id,label,icon,action\}]，存在内置flyTo、edit、delete命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如({\})     | array | [{id: 'flyTo'\},{id: 'edit'\},{id: 'delete'\}] |      |
| Commands      | 视点命令列表，形如[{id,label,icon,action\}]，存在内置flyTo、edit、delete命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数，参数形如(viewpoint) | array | [{id: 'flyTo'\},{id: 'edit'\},{id: 'delete'\}] |      |
| viewpoints    | 视点列表                                                                                                                                                                | array | []                                             |      |
| toolbar       | 工具栏                                                                                                                                                                  | slot  |                                                |      |

### 方法

| 名称          | 描述             | 版本 |
| ------------- | ---------------- | ---- |
| getViewpoints | 获取视点列表     |      |
| clear         | 清除视点飞行状态 |      |

:::
