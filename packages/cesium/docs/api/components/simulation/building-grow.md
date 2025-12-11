# BuildingGrow 单体建筑生长

支持以时间维度动态模拟单体建筑构件的建造过程，实现4D施工进度可视化，常用于数字孪生城市与智慧工地等场景。

> `<mapgis-3d-building-grow></mapgis-3d-building-grow>`

## 基本用法

<preview path="../../../../components/simulation/building-grow/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                 | 类型   | 默认值     | 版本 |
| ---------- | ------------------------------------ | ------ | ---------- | ---- |
| playTime   | 单体建筑生长的进度条播放时间(秒)     | number | 30         |      |
| timeFormat | 单体建筑生长的进度条日期格式(day.js) | string | YYYY.MM.DD |      |

### 方法

| 名称       | 描述             | 版本 |
| ---------- | ---------------- | ---- |
| simulate   | 开始执行建筑生长 |      |
| clearState | 清除单体建筑生长 |      |

:::
