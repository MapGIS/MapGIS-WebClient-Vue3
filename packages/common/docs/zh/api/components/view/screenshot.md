# Screenshot 屏幕快照

可用于截取当前视图上的图片，支持tiff、bmp、png、gif、jpg、ico、pdf格式。

> `<mapgis-screenshot></mapgis-screenshot>`

## 基本用法

<preview path="../../../../../components/view/screenshot/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数     | 说明                                                 | 类型                               | 默认值         | 版本 |
| -------- | ---------------------------------------------------- | ---------------------------------- | -------------- | ---- |
| format   | 图片格式，支持tiff、bmp、png、gif、jpg、ico、pdf格式 | tiff\|bmp\|png\|gif\|jpg\|ico\|pdf | png            |      |
| filename | 图片文件名                                           | string                             | screenshotFile |      |
| width    | pdf中图片宽度                                        | number                             | 1920           |      |
| height   | pdf中图片高度                                        | number                             | 1080           |      |

### 事件

| 事件名称   | 说明               | 回调参数              | 版本 |
| ---------- | ------------------ | --------------------- | ---- |
| screenshot | 截图结束发送该事件 | base64格式的url字符串 |      |

:::
