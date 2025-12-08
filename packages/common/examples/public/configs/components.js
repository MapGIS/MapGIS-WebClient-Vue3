/**
 * 存放组件配置常量
 *
 * id: xxx                          // 唯一ID
 * name: xxx                        // 功能组件分组名称
 * icon: xxx                        // 图标，图标以svg的方式加载
 * children: {                      // 功能组件列表
 *   component: xxx                 // 组件名称
 *   name: xxx                      // 功能组件名称（中文）
 *   thumbnail: xxx                 // 缩略图，指向public目录下的图片，4:3尺寸，96*72
 * }
 *
 */
window.COMPONENTS_CONFIG = [
  {
    id: 'view',
    name: '视图',
    icon: 'view',
    children: [
      {
        component: 'MapgisZoom',
        name: '缩放',
        thumbnail: './images/components/view/zoom.png'
      },
      {
        component: 'MapgisScreenshot',
        name: '屏幕快照',
        thumbnail: './images/components/view/screenshot.png'
      },
      {
        component: 'MapgisBasicMeasure',
        name: '量算',
        thumbnail: './images/components/view/basicMeasure.png'
      },
      {
        component: 'MapgisScale',
        name: '比例尺',
        thumbnail: './images/components/view/scale.png'
      }
    ]
  },
  {
    id: 'layer',
    name: '图层',
    icon: 'layer',
    children: [
      {
        component: 'MapgisLayerManager',
        name: '图层管理',
        thumbnail: './images/components/layer/layerManager.png'
      },
      {
        component: 'MapgisLayerInfo',
        name: '图层信息',
        thumbnail: './images/components/layer/layerInfo.png'
      },
      {
        component: 'MapgisLayerAttribute',
        name: '图层属性',
        thumbnail: './images/components/layer/layerAttribute.png'
      },
      {
        component: 'MapgisLayerStyle',
        name: '图层样式',
        thumbnail: './images/components/layer/layerStyle.png'
      },
      {
        component: 'MapgisSymbolStyle',
        name: '符号样式',
        thumbnail: './images/components/layer/symbolStyle.png'
      },
      {
        component: 'MapgisLabelStyle',
        name: '注记样式',
        thumbnail: './images/components/layer/labelStyle.png'
      },
      {
        component: 'MapgisBasemapManager',
        name: '底图管理',
        thumbnail: './images/components/layer/basemapManager.png'
      }
    ]
  },
  {
    id: 'service',
    name: '服务',
    icon: 'service',
    children: [
      {
        component: 'MapgisServiceSelect',
        name: '服务选择',
        thumbnail: './images/components/service/serviceSelect.png'
      },
      {
        component: 'MapgisAddData',
        name: '添加数据',
        thumbnail: './images/components/service/addData.png'
      }
    ]
  },
  {
    id: 'query',
    name: '查询',
    icon: 'query',
    children: [
      {
        component: 'MapgisFeatureQuery',
        name: '要素查询',
        thumbnail: './images/components/query/featureQuery.png'
      },
      {
        component: 'MapgisAttributeQuery',
        name: '属性查询',
        thumbnail: './images/components/query/attributeQuery.png'
      },
      {
        component: 'MapgisAttributeFilter',
        name: '属性过滤',
        thumbnail: './images/components/query/attributeFilter.png'
      },
      {
        component: 'MapgisAttributeStatistics',
        name: '属性统计',
        thumbnail: './images/components/query/attributeStatistics.png'
      },
      {
        component: 'MapgisPick',
        name: '拾取',
        thumbnail: './images/components/query/pick.png'
      }
    ]
  },
  {
    id: 'plotting',
    name: '标绘',
    icon: 'plot',
    children: [
      {
        component: 'MapgisBasicPlotting',
        name: '基础标绘',
        thumbnail: './images/components/plotting/basicPlotting.png'
      }
    ]
  }
]
