# CityGrow 城市生长

介绍。

> `<mapgis-3d-city-grow></mapgis-3d-city-grow>`

## 基本用法

<preview path="../../../../components/simulation/city-grow/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明                             | 类型                                        | 默认值                                                       | 版本 |
| -------------- | -------------------------------- | ------------------------------------------- | ------------------------------------------------------------ | ---- |
| dataSourceList | 城市生长数据源列表               | [CityGrowDataSource[]](#citygrowdatasource) | []                                                           |      |
| buildingColors | 城市生长颜色区间                 | array                                       | ['rgba(245,33,0,1)', 'rgba(255,121,26,1)','rgba(255,164,46,1)','rgba(255,209,82,1)'] |      |
| playTime       | 城市生长的进度条播放时间(秒)     | number                                      | 30                                                           |      |
| timeFormat     | 城市生长的进度条日期格式(day.js) | string                                      | YYYY.M.D                                                     |      |

### 事件

| 事件名称 | 说明                 | 回调参数                                  | 版本 |
| -------- | -------------------- | ----------------------------------------- | ---- |
| select   | 城市生长数据源选择项 | [CityGrowDataSource](#citygrowdatasource) |      |

### 方法

| 名称       | 描述             | 版本 |
| ---------- | ---------------- | ---- |
| analysis   | 开始城市生长     |      |
| clearState | 清除城市生长效果 |      |

### CityGrowDataSource

城市生长数据源

```typescript
export interface CityGrowDataSource {
  url: string // 数据源
  tokenKey?: number // 数据源的tokenkey
  tokenValue?: string // 数据源的tokenValue
}
```

:::
