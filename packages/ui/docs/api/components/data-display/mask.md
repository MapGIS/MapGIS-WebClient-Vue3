# Mask 遮罩层

可用于长耗时任务的加载提示。

> `<mapgis-ui-mask></mapgis-ui-mask>`

## 基本用法

<preview path="../../../../components/data-display/mask/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数             | 说明               | 类型        | 默认值     | 版本 |
| ---------------- | ------------------ | ----------- | ---------- | ---- |
| parentDivClass   | 父级区块的类选择器 | string      |            |      |
| parentDivElement | 父级区块元素       | HTMLElement |            |      |
| loading          | 加载状态           | boolean     | false      |      |
| text             | 加载文本           | string      | Loading... |      |

### 方法

| 名称                 | 描述         | 版本 |
| -------------------- | ------------ | ---- |
| addMask              | 添加遮罩效果 |      |
| updateMaskText(text) | 更新遮罩文字 |      |
| removeMask           | 移除遮罩效果 |      |

:::
