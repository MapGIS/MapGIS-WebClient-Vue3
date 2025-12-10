# ModelExplosion 爆炸分析

支持将三维模型中的对象按指定分组依据，沿选定方向依次平移分离，生成便于观察内部结构的分解视图。

> `<mapgis-3d-model-explosion></mapgis-3d-model-explosion>`

## 基本用法

<preview path="../../../../components/model-analysis/model-explosion/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数               | 说明     | 类型        | 默认值 | 版本 |
| ------------------ | -------- | ----------- | ------ | ---- |
| explosionDistance  | 爆炸距离 | number      | 500    |      |
| explosionDirection | 爆炸方向 | x \| y \| z | y      |      |

### 方法

| 名称       | 描述             | 版本 |
| ---------- | ---------------- | ---- |
| analysis   | 执行爆炸分析     |      |
| clearState | 清除爆炸分析效果 |      |

:::
