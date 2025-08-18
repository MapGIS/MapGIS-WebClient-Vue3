# Fluid

介绍。

> `<mapgis-3d-fluid></mapgis-3d-fluid>`

## 基本用法

<preview path="../../../../components/simulation/fluid/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数           | 说明           | 类型                                    | 默认值                                          | 版本 |
| -------------- | -------------- | --------------------------------------- | ----------------------------------------------- | ---- |
| fluidColorList | 流体颜色选择项 | [FluidColorOption](#fluidcoloroption)[] | [defaultFluidColorList](#defaultfluidcolorlist) | ---- |

### 事件

| 事件名称 | 说明 | 回调参数 | 版本 |
| -------- | ---- | -------- | ---- |

### 方法

| 名称               | 描述          | 版本 |
| ------------------ | ------------- | ---- |
| handleStartOrpause | 开始/暂停模拟 | ---- |
| analysis           | 开始流体仿真  | ---- |
| clearState         | 清除仿真结果  | ---- |

### FluidColorOption

```javascript
/**
 * 流体颜色项
 */
export interface fluidColorOption {
  /** 显示名称 */
  label: string;
  /** 深度-颜色映射表 */
  value: Array<ColorOption>
}

/**
 * 流体颜色值
 */
export interface ColorOption {
  min: number // 区间最小深度
  max: number // 区间最大深度
  config: string // 区间颜色值，支持CSS颜色字符串
}
```

### defaultFluidColorList

```javascript
export const defaultFluidColorList = [
  {
    id: '1',
    value: [
      { min: 0, max: 4, config: 'rgba(0, 0, 0, 0)' },
      { min: 4, max: 10, config: '#EAF0FF' },
      { min: 10, max: 30, config: '#C9D8FE' },
      { min: 30, max: 50, config: '#A9C1FF' },
      { min: 50, max: 70, config: '#99B5FF' },
      { min: 70, max: 100, config: '#789EFF' },
      { min: 100, max: 140, config: '#477BFF' },
      { min: 140, max: 180, config: '#1E5EFF' },
      { min: 180, max: 230, config: '#0045F4' },
      { min: 230, max: 280, config: '#0035BB' },
      { min: 280, max: 320, config: '#002992' },
      { min: 320, max: 350, config: '#001B61' },
      { min: 350, max: 380, config: '#001449' }
    ],
    label: '水面颜色'
  },
  {
    id: '2',
    value: [
      { min: 0, max: 4, config: 'rgba(0, 0, 0, 0)' },
      { min: 4, max: 10, config: '#AAF189' },
      { min: 10, max: 30, config: '#A7F097' },
      { min: 30, max: 50, config: '#A7F097' },
      { min: 50, max: 70, config: '#0003F6' },
      { min: 70, max: 100, config: '#FC01FF' },
      { min: 100, max: 140, config: '#84003B' },
      { min: 140, max: 180, config: '#FDAA05' },
      { min: 180, max: 230, config: '#D08A05' },
      { min: 230, max: 280, config: '#FC6607' },
      { min: 280, max: 320, config: '#FD6700' },
      { min: 320, max: 350, config: '#E40200' },
      { min: 350, max: 380, config: '#9E0005' }
    ],
    label: '多色色表'
  },
  {
    id: '3',
    value: [
      { min: 0, max: 4, config: 'rgba(54, 62, 153, 0)' },
      { min: 4, max: 10, config: 'rgba(54, 62, 153, 0.9)' }
    ],
    label: '单色-蓝'
  }
]
```

:::
