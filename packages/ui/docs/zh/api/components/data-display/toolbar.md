# Toolbar 工具栏

适用于放置工具按钮和其他元素。

> `<mapgis-ui-toolbar></mapgis-ui-toolbar>`
>
> `<mapgis-ui-title></mapgis-ui-title>`
>
> `<mapgis-ui-toolbar-space></mapgis-ui-toolbar-space>`
>
> `<mapgis-ui-toolbar-command></mapgis-ui-toolbar-command>`
>
> `<mapgis-ui-toolbar-command-group></mapgis-ui-toolbar-command-group>`

## 基本用法

<preview path="../../../../../components/data-display/toolbar/examples/basic.vue"></preview>

:::api

## API

### Toolbar

| 参数     | 说明         | 类型           | 默认值  | 版本 |
| -------- | ------------ | -------------- | ------- | ---- |
| size     | 大小         | small\|default | default |      |
| bordered | 是否显示边框 | boolean        | true    |      |

### Toolbar.Title

| 参数       | 说明           | 类型    | 默认值 | 版本 |
| ---------- | -------------- | ------- | ------ | ---- |
| hasPadding | 是否显示内边距 | boolean | true   |      |

### Toolbar.Space

<br/>
充满工具栏剩余的空间。

### Toolbar.Command

| 参数          | 说明                                         | 类型                  | 默认值  | 版本 |
| ------------- | -------------------------------------------- | --------------------- | ------- | ---- |
| size          | 大小                                         | small\|default\|large | default |      |
| title         | 标题                                         | string                |         |      |
| icon          | 图片，支持 SVG、Base64、URL、MapGIS Iconfont | string                |         |      |
| active        | 是否激活                                     | boolean               | false   |      |
| disabled      | 是否禁用                                     | boolean               | false   |      |
| hoverBordered | 鼠标移入是否显示边框                         | boolean               | false   |      |

### Toolbar.Command 事件

| 事件名称 | 说明       | 回调参数 | 版本 |
| -------- | ---------- | -------- | ---- |
| click    | 点击时回调 | e: Event |      |

### Toolbar.Command.Group

| 参数                         | 说明                         | 类型    | 默认值 | 版本 |
| ---------------------------- | ---------------------------- | ------- | ------ | ---- |
| removeFirstCommandLeftMargin | 是否删除第一个命令的左边距   | boolean | true   |      |
| removeLastCommandRightMargin | 是否删除最后一个命令的右边距 | boolean | true   |      |

:::
