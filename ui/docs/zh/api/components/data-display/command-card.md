# CommandCard 命令卡片

命令卡片，支持放置一系列命令按钮。

> `<mapgis-ui-command-card></mapgis-ui-command-card>`

## 基本用法

<preview path="../../../../../examples/src/previews/self-developed/data-display/CommandCard.vue"></preview>

:::api

## API

### 属性

| 参数      | 说明                                                                                                  | 类型                  | 默认值  | 版本 |
| --------- | ----------------------------------------------------------------------------------------------------- | --------------------- | ------- | ---- |
| title     | 标题                                                                                                  | string\|slot          |         |      |
| commands  | 命令列表，形如[{title, icon, method}]，其中method是命令点击后执行的函数，参数是{title, icon, method\} | array \| slot         |         |      |
| size      | 大小                                                                                                  | small\|default\|large | default |      |
| boxShadow | 是否有阴影                                                                                            | boolean               | false   |      |
| bordered  | 是否有边框                                                                                            | boolean               | true    |      |
| loading   | 加载状态                                                                                              | boolean               | false   |      |

:::
