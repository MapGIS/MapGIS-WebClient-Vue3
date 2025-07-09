# GradientColorSelect 渐变颜色选择器

可用于专题图中的渐变颜色选择。

> `<mapgis-ui-gradient-color-select></mapgis-ui-gradient-color-select>`

## 基本用法

<preview path="../../../../components/data-entry/gradient-color-select/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数            | 说明                                                                                               | 类型    | 默认值 | 版本 |
| --------------- | -------------------------------------------------------------------------------------------------- | ------- | ------ | ---- |
| colorsOptions   | 渐变颜色选项，形如{[colors, style]}，其中colors以逗号分隔的16进制颜色，style是基于colors的渐变样式 | array   | []     |      |
| colors(v-model) | 渐变颜色值，是一组16进制颜色通过逗号分隔的字符串                                                   | string  |        |      |
| disabled        | 是否禁用                                                                                           | boolean | false  |      |

### 事件

| 事件名称 | 说明           | 回调参数       | 版本 |
| -------- | -------------- | -------------- | ---- |
| change   | 输入变化时回调 | colors, isAuto |      |

### 方法

| 名称                                          | 描述                                           | 版本 |
| --------------------------------------------- | ---------------------------------------------- | ---- |
| generateColorSequence(colors, opacity, count) | 根据颜色字符串和不透明度生成指定数量的颜色序列 |      |

:::
