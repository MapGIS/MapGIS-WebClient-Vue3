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
        thumbnail: './images/components/scene/sceneSetting.png'
      },
      {
        component: 'Mapgis3dSceneRotate',
        name: '场景旋转',
        thumbnail: './images/components/scene/sceneRotate.png'
      },
      {
        component: 'Mapgis3dSceneProjector',
        name: '场景投放',
        thumbnail: './images/components/scene/sceneProjector.png'
      },
      {
        component: 'Mapgis3dScenePathRoaming',
        name: '路线漫游',
        thumbnail: './images/components/scene/scenePathRoaming.png'
      },
      {
        component: 'Mapgis3dSceneFreeRoaming',
        name: '自由漫游',
        thumbnail: './images/components/scene/sceneFreeRoaming.png'
      },
      {
        component: 'Mapgis3dSceneViewpointManager',
        name: '视点管理',
        thumbnail: './images/components/scene/sceneViewpointManager.png'
      },
      {
        component: 'Mapgis3dSceneMeasure',
        name: '场景量算',
        thumbnail: './images/components/scene/sceneMeasure.png'
      },
      {
        component: 'Mapgis3dSceneCompare',
        name: '场景卷帘',
        thumbnail: './images/components/scene/sceneCompare.png'
      },
      {
        component: 'Mapgis3dSceneModePicker',
        name: '场景模式切换',
        thumbnail: './images/components/scene/sceneModePicker.png'
      }
    ]
  },
  {
    id: 'layer',
    name: '图层',
    icon: 'layer',
    children: [
      {
        component: 'Mapgis3dModelStretch',
        name: '模型拉伸',
        thumbnail: './images/components/layer/modelStretch.png'
      },
      {
        component: 'Mapgis3dModelTransform',
        name: '模型变换',
        thumbnail: './images/components/layer/modelTransform.png'
      },
      {
        component: 'Mapgis3dModelSetting',
        name: '模型设置',
        thumbnail: './images/components/layer/modelSetting.png'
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
        thumbnail: './images/components/analysis3d/sightline.png'
      },
      {
        component: 'Mapgis3dViewshed',
        name: '可视域分析',
        thumbnail: './images/components/analysis3d/viewshed.png'
      },
      {
        component: 'Mapgis3dShadow',
        name: '阴影分析',
        thumbnail: './images/components/analysis3d/shadow.png'
      },
      {
        component: 'Mapgis3dSkyline',
        name: '天际线分析',
        thumbnail: './images/components/analysis3d/skyline.png'
      },
      {
        component: 'Mapgis3dElevationProfile',
        name: '高程剖面分析',
        thumbnail: './images/components/analysis3d/elevationProfile.png'
      },
      {
        component: 'Mapgis3dExcavation',
        name: '开挖分析',
        thumbnail: './images/components/analysis3d/excavation.png'
      },
      {
        component: 'Mapgis3dFlatten',
        name: '压平分析',
        thumbnail: './images/components/analysis3d/flatten.png'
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
        thumbnail: './images/components/terrainAnalysis/terrainSlope.png'
      },
      {
        component: 'Mapgis3dTerrainIsoline',
        name: '等值线分析',
        thumbnail: './images/components/terrainAnalysis/terrainIsoline.png'
      },
      {
        component: 'Mapgis3dTerrainInundation',
        name: '淹没分析',
        thumbnail: './images/components/terrainAnalysis/terrainInundation.png'
      },
      {
        component: 'Mapgis3dTerrainEarthwork',
        name: '填挖方分析',
        thumbnail: './images/components/terrainAnalysis/terrainEarthwork.png'
      }
    ]
  },
  {
    id: 'modelAnalysis',
    name: '模型分析',
    icon: 'modelAnalysis',
    children: [
      {
        component: 'Mapgis3dModelHeightLimited',
        name: '限高分析',
        thumbnail: './images/components/modelAnalysis/heightLimited.png'
      },
      {
        component: 'Mapgis3dModelCutting',
        name: '剖切分析',
        thumbnail: './images/components/modelAnalysis/cutting.png'
      },
      {
        component: 'Mapgis3dModelSection',
        name: '剖面分析',
        thumbnail: './images/components/modelAnalysis/section.png'
      },
      {
        component: 'Mapgis3dModelExplosion',
        name: '爆炸分析',
        thumbnail: './images/components/modelAnalysis/explosion.png'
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
        thumbnail: './images/components/specialEffects/particleSystem.png'
      }
    ]
  },
  {
    id: 'simulation',
    name: '模拟仿真',
    icon: 'simulation',
    children: [
      {
        component: 'Mapgis3dFluid',
        name: '流体仿真',
        thumbnail: './images/components/simulation/fluid.png'
      },
      {
        component: 'Mapgis3dPondingSimulation',
        name: '积水仿真',
        thumbnail: './images/components/simulation/pondingSimulation.png'
      },
      {
        component: 'Mapgis3dFlowField',
        name: '流场可视化',
        thumbnail: './images/components/simulation/flowField.png'
      },
      {
        component: 'Mapgis3dCityGrow',
        name: '城市生长',
        thumbnail: './images/components/simulation/cityGrow.png'
      },
      {
        component: 'Mapgis3dBuildingGrow',
        name: '单体建筑生长',
        thumbnail: './images/components/simulation/buildingGrow.png'
      }
    ]
  }
]
