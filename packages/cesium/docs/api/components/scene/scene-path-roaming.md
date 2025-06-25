# ScenePathRoaming 路线漫游

可用于对场景中的路线进行漫游。

> `<mapgis-3d-scene-path-roaming></mapgis-3d-scene-path-roaming>`

## 基本用法

<preview path="../../../../components/scene/scene-path-roaming/examples/basic.vue"></preview>

## 园区

<preview path="../../../../components/scene/scene-path-roaming/examples/park.vue"></preview>

## 飞行

<preview path="../../../../components/scene/scene-path-roaming/examples/fly.vue"></preview>

:::api

## API

### 属性

| 参数     | 说明                                                                                                                                            | 类型  | 默认值                            | 版本 |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------- | ----- | --------------------------------- | ---- |
| commands | 工具栏命令列表，形如[{id,label,icon,action\}]，存在内置import、export命令ID，对于外部命令需要传入完整属性，对内置命令只需要传入ID，action为函数 | array | [{id: 'import'\},{id: 'export'\}] |      |
| paths    | 漫游路线列表                                                                                                                                    | array | []                                |      |
| models   | 漫游模型列表                                                                                                                                    | array | []                                |      |

### 方法

| 名称       | 描述                       | 版本 |
| ---------- | -------------------------- | ---- |
| getPaths   | 获取漫游路线列表           |      |
| clearState | 清除路线漫游状态           |      |
| clear      | 清除路线漫游状态和路线数据 |      |

:::
