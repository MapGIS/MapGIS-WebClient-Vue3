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
    id: 'map',
    name: '地图',
    icon: 'map',
    children: [
      {
        component: 'MapgisMapSetting',
        name: '地图设置',
        thumbnail: './images/components/map/mapSetting.png'
      },
      {
        component: 'MapgisMapCompare',
        name: '地图卷帘',
        thumbnail: './images/components/map/mapCompare.png'
      }
    ]
  }
]
