# ScreenShot

介绍。

> `<mapgis-screen-shot></mapgis-screen-shot>`

## 基本用法

<preview path="../../../../components/view/screen-shot/examples/basic.vue"></preview>

:::api

## API

### 属性

| 参数       | 说明                                                 | 类型                      | 默认值         | 版本 |
| ---------- | ---------------------------------------------------- | ------------------------- | -------------- | ---- |
| engineType | 当前引擎类型                                         | cesium\|mapboxgl\|leaflet | cesium         |      |
| format     | 照片格式，支持tiff，bmp，png，gif，jpg，ico，pdf格式 | string                    | png            |      |
| filename   | 下载文件名                                           | string                    | screenshotFile |      |
| width      | pdf图片宽度                                          | number                    | 1920           |      |
| height     | pdf图片高度                                          | number                    | 1080           |      |

### 事件

| 事件名称   | 说明               | 回调参数              | 版本 |
| ---------- | ------------------ | --------------------- | ---- |
| screenshot | 截图结束发送该事件 | base64格式的url字符串 |      |

### 方法

无
