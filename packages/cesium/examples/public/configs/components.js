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
    id: 'scene',
    name: '场景',
    icon: 'scene',
    children: [
      {
        component: 'Mapgis3dSceneSetting',
        name: '场景设置',
        thumbnail: '/images/components/scene/sceneSetting.png'
      }
    ]
  },
  {
    id: 'analysis3d',
    name: '三维分析',
    icon: 'analysis3d',
    children: [
      {
        component: 'Mapgis3dSightline',
        name: '通视分析',
        thumbnail: '/images/components/analysis3d/sightline.png'
      },
      {
        component: 'Mapgis3dViewshed',
        name: '可视域分析',
        thumbnail: '/images/components/analysis3d/viewshed.png'
      },
      {
        component: 'Mapgis3dShadow',
        name: '阴影分析',
        thumbnail: '/images/components/analysis3d/shadow.png'
      },
      {
        component: 'Mapgis3dSkyline',
        name: '天际线分析',
        thumbnail: '/images/components/analysis3d/skyline.png'
      },
      {
        component: 'Mapgis3dElevationProfile',
        name: '高程剖面分析',
        thumbnail: '/images/components/analysis3d/elevation-profile.png'
      }
    ]
  },
  {
    id: 'terrainAnalysis',
    name: '地形分析',
    icon: 'terrainAnalysis',
    children: [
      {
        component: 'Mapgis3dTerrainSlope',
        name: '坡度坡向分析',
        thumbnail: '/images/components/terrainAnalysis/terrainSlope.png'
      },
      {
        component: 'Mapgis3dTerrainIsoline',
        name: '等值线分析',
        thumbnail: '/images/components/terrainAnalysis/terrainIsoline.png'
      },
      {
        component: 'Mapgis3dTerrainInundation',
        name: '淹没分析',
        thumbnail: '/images/components/terrainAnalysis/terrainInundation.png'
      },
      {
        component: 'Mapgis3dTerrainEarthwork',
        name: '填挖方分析',
        thumbnail: '/images/components/terrainAnalysis/terrainEarthwork.png'
      }
    ]
  },
  {
    id: 'specialEffects',
    name: '特效',
    icon: 'specialEffects',
    children: [
      {
        component: 'Mapgis3dParticleSystem',
        name: '粒子系统',
        thumbnail: '/images/components/specialEffects/particleSystem.png'
      }
    ]
  }
]
