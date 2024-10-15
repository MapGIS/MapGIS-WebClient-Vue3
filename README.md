<div align="center">

基于 Vue 3 + Vite + TypeScript 的组件库。

</div>

## 特性

- 开箱即用的高质量 Vue 3组件
- 丰富的文档和示例

## 深入了解

### 代码结构

```text
├── liba                            // a组件库
│   ├── components                  // 组件库源码
│   ├── docs                        // VitePress API文档
│   ├── entrance                    // 组件库入口
│   ├── examples                    // 示例程序
│   ├── storybook                   // 组件故事书
│   ├── utils                       // 工具包
├── libb                            // b组件库
├── libc                            // c组件库
```

### 环境准备

本项目是一个基于pnpm的单体多包仓库，只支持pnpm包管理器，请先确保是否已经安装pnpm

> Node.js版本要求18以上

```
# npm安装pnpm
npm i -g pnpm

# yarn安装pnpm
yarn global add yarn安装pnpm
```

### 开发

```shell
# 安装
pnpm install

# 运行组件库a示例
pnpm liba:serve

# 打包组件库a
pnpm liba:build

# 运行组件库a地图故事
pnpm liba:storybook

# 运行组件库a文档
pnpm liba:docs:dev

```

更多操作请参考package.json中的脚本命令
