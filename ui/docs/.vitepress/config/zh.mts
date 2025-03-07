import { type DefaultTheme, defineConfig } from 'vitepress'

export const zh = defineConfig({
  lang: 'zh-Hans',
  themeConfig: {
    darkModeSwitchLabel: '主题',
    darkModeSwitchTitle: '切换到深色模式',
    docFooter: {
      next: '下一页',
      prev: '上一页'
    },
    langMenuLabel: '多语言',
    lastUpdated: {
      formatOptions: {
        dateStyle: 'short',
        timeStyle: 'medium'
      },
      text: '最后更新于'
    },
    lightModeSwitchTitle: '切换到浅色模式',
    outline: {
      label: '页面导航'
    },
    returnToTopLabel: '回到顶部',
    nav: [
      {
        text: '组件',
        link: '/zh/api/guide/quick-start'
      }
    ],
    sidebar: {
      '/zh/api': [
        {
          text: '开发指南',
          collapsed: false,
          items: [
            {
              text: '介绍',
              link: '/zh/api/guide/introduction'
            },
            {
              text: '安装',
              link: '/zh/api/guide/install'
            },
            {
              text: '快速上手',
              link: '/zh/api/guide/quick-start'
            }
          ]
        },
        {
          text: '组件',
          collapsed: false,
          items: [
            {
              text: 'Aaa',
              link: '/zh/api/components/aaa'
            },
            {
              text: 'Bbb',
              link: '/zh/api/components/bbb'
            },
            {
              text: 'Ccc',
              collapsed: false,
              items: [
                {
                  text: 'Lll',
                  link: '/zh/api/components/ccc/lll'
                },
                {
                  text: 'Mmm',
                  link: '/zh/api/components/ccc/mmm'
                }
              ]
            },
            {
              text: 'Ddd',
              link: '/zh/api/components/ddd'
            },
            {
              text: 'Ddd',
              collapsed: false,
              items: [
                {
                  text: 'Ppp',
                  link: '/zh/api/components/ddd/ppp'
                },
                {
                  text: 'Qqq',
                  collapsed: false,
                  items: [
                    {
                      text: 'Uuu',
                      link: '/zh/api/components/ddd/qqq/uuu'
                    },
                    {
                      text: 'Vvv',
                      link: '/zh/api/components/ddd/qqq/vvv'
                    }
                  ]
                }
              ]
            },
            {
              text: '基础',
              collapsed: false,
              items: [
                {
                  text: 'Iconfont 字体图标',
                  link: '/zh/api/components/general/iconfont'
                },
                {
                  text: 'IconIdentity 特征图标',
                  link: '/zh/api/components/general/icon-identity'
                }
              ]
            },
            {
              text: '布局',
              collapsed: false,
              items: [
                {
                  text: 'Div 区块',
                  link: '/zh/api/components/layout/div'
                },
                {
                  text: 'RowFlex 弹性布局行',
                  link: '/zh/api/components/layout/row-flex'
                },
                {
                  text: 'SettingFooter 设置页脚',
                  link: '/zh/api/components/layout/setting-footer'
                }
              ]
            },
            {
              text: '数据录入',
              collapsed: false,
              items: [
                {
                  text: 'ClassificationSetting 分类设置',
                  link: '/zh/api/components/data-entry/classification-setting'
                },
                {
                  text: 'ColorCheckbox 颜色多选框',
                  link: '/zh/api/components/data-entry/color-checkbox'
                },
                {
                  text: 'ColorPicker 颜色选择器',
                  link: '/zh/api/components/data-entry/color-picker'
                },
                {
                  text: 'ColorPickPanel 颜色选择面板',
                  link: '/zh/api/components/data-entry/color-pick-panel'
                },
                {
                  text: 'ColorsSetting 颜色列表设置',
                  link: '/zh/api/components/data-entry/colors-setting'
                },
                {
                  text: 'ExportFileModal 导出文件对话框',
                  link: '/zh/api/components/data-entry/export-file-modal'
                },
                {
                  text: 'ImgCheckbox 图片多选框',
                  link: '/zh/api/components/data-entry/img-checkbox'
                },
                {
                  text: 'InputNumberPanel 数字输入框面板',
                  link: '/zh/api/components/data-entry/input-number-panel'
                },
                {
                  text: 'SettingForm 设置表单',
                  link: '/zh/api/components/data-entry/setting-form'
                },
                {
                  text: 'SwitchPanel 开关面板',
                  link: '/zh/api/components/data-entry/switch-panel'
                }
              ]
            },
            {
              text: '数据显示',
              collapsed: false,
              items: [
                {
                  text: 'CollapseButton 折叠按钮',
                  link: '/zh/api/components/data-display/collapse-button'
                },
                {
                  text: 'CommandCard 命令卡片',
                  link: '/zh/api/components/data-display/command-card'
                },
                {
                  text: 'GroupTab 分组标签',
                  link: '/zh/api/components/data-display/group-tab'
                },
                {
                  text: 'Mask 遮罩层',
                  link: '/zh/api/components/data-display/mask'
                },
                {
                  text: 'Placement 定位容器',
                  link: '/zh/api/components/data-display/placement'
                },
                {
                  text: 'Toolbar 工具栏',
                  link: '/zh/api/components/data-display/toolbar'
                },
                {
                  text: 'Window 窗口',
                  link: '/zh/api/components/data-display/window'
                }
              ]
            }
          ]
        },
        {
          text: '其它',
          collapsed: false,
          items: [
            {
              text: '更新日志',
              link: '/zh/api/other/change-log'
            },
            {
              text: '常见问题',
              link: '/zh/api/other/faq'
            }
          ]
        }
      ]
    }
  }
})
export const search: DefaultTheme.AlgoliaSearchOptions['locales'] = {
  zh: {
    placeholder: '搜索文档',
    translations: {
      button: {
        buttonAriaLabel: '搜索文档',
        buttonText: '搜索文档'
      },
      modal: {
        errorScreen: {
          helpText: '你可能需要检查你的网络连接',
          titleText: '无法获取结果'
        },
        footer: {
          closeText: '关闭',
          navigateText: '切换',
          searchByText: '搜索提供者',
          selectText: '选择'
        },
        noResultsScreen: {
          noResultsText: '无法找到相关结果',
          reportMissingResultsLinkText: '点击反馈',
          reportMissingResultsText: '你认为该查询应该有结果？',
          suggestedQueryText: '你可以尝试查询'
        },
        searchBox: {
          cancelButtonAriaLabel: '取消',
          cancelButtonText: '取消',
          resetButtonAriaLabel: '清除查询条件',
          resetButtonTitle: '清除查询条件'
        },
        startScreen: {
          favoriteSearchesTitle: '收藏',
          noRecentSearchesText: '没有搜索历史',
          recentSearchesTitle: '搜索历史',
          removeFavoriteSearchButtonTitle: '从收藏中移除',
          removeRecentSearchButtonTitle: '从搜索历史中移除',
          saveRecentSearchButtonTitle: '保存至搜索历史'
        }
      }
    }
  }
}
