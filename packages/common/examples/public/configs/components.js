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
    icon: 'scene',
    children: [
      {
        component: 'MapgisBasicMeasure',
        name: '量测',
        thumbnail: '/images/components/view/basic-measure.png'
      }
    ]
  }
]
