/**
 * 存放服务数据配置常量，数组结构，可以配置多个分组的服务数据
 *
 * id: xxx                          // 唯一ID
 * title: xxx                       // 服务数据分组名称
 * icon: xxx                        // 图标，图标以svg的方式加载
 * children: {                      // 服务数据列表
 *   id: xxx                        // 唯一ID
 *   title: xxx                     // 服务数据名称
 *   type: xxx                      // 服务数据类型，与WebClient Common库中的LayerType保持一致
 *   url: xxx                       // 服务URL，可以http或https开头，不开头的时候，需要根据sourceType拼接上window.SERVERS_CONFIG中对应的服务地址
 *   sourceType: xxx                // 服务数据来源类型，取值igs、file等，默认是igs，表示IGServer服务，当为file时，表示文件服务
 *   thumbnail: xxx                 // 缩略图，指向public目录下的图片，4:3尺寸，96*72
 *   state: 0                       // 服务加载的状态，0表示未加载，1表示已加载，可初始设置为1表示默认加载
 *   tokenKey: xxx                  // 服务访问令牌key
 *   tokenValue: xxx                // 服务访问令牌值
 *   jump: xxx                      // 表示跳转，可取值true|false|{}，默认为true，需要加载时或再次点击时跳转需要设置为true|跳转位置
 * }
 *
 */
window.SERVICES_CONFIG = [
  {
    id: 'commonLayers',
    title: '通用',
    icon: 'commonLayers',
    children: [
      {
        id: 'zondyOSGB',
        title: '倾斜摄影模型',
        type: 'm3d-cache',
        url: '/igs/rest/services/M3Dv2/zondyOSGB/M3dServer',
        thumbnail: './images/services/commonLayers/zondyOSGB.png',
        state: 0
      },
      {
        id: 'zondyBuilding',
        title: '中地大楼',
        type: 'm3d-cache',
        url: '/3DData/ModelCache/M3D/1.0/ZondyFaceModels/ZondyFaceModels.mcj',
        sourceType: 'file',
        thumbnail: './images/services/commonLayers/zondyBuilding.png',
        state: 0
      },
      {
        id: 'buildingGrow',
        title: '单体建筑',
        type: 'm3d-cache',
        url: '/igs/rest/services/M3Dv2/BIM单体建筑生长time/M3dServer',
        thumbnail: './images/services/commonLayers/buildingGrow.png',
        state: 0
      },
      {
        id: 'dayanta',
        title: '大雁塔 3D Tiles',
        type: 'cesium-3dtiles-model-cache',
        url: '/igs/rest/services/Scene/大雁塔3DTilesServer/3DTilesServer',
        thumbnail: './images/services/commonLayers/dayanta.png',
        state: 0
      },
      {
        id: 'dizhiti',
        title: '地质体模型',
        type: 'igs-scene',
        url: '/igs/rest/services/Scene/地质体模型/SceneServer',
        thumbnail: './images/services/commonLayers/dizhiti.png',
        state: 0,
        scenes: [
          {
            // 设置子图层初始化参数
            sublayers: [
              {
                // 子图层id
                id: '0',
                // 子图层初始化参数
                extensionOptions: {
                  // 开启自动跳转
                  autoReset: true,
                  hasSectionGeometry: true
                }
              }
            ]
          }
        ]
      },
      {
        id: 'hubei4326MapDoc',
        title: '湖北省4326地图文档',
        type: 'igs-map-image',
        url: '/igs/rest/services/Map/湖北省4326/MapServer',
        thumbnail: './images/services/commonLayers/hubei4326MapDoc.png',
        state: 0
      },
      {
        id: 'hubei4326Tile',
        title: '湖北省4326瓦片服务',
        type: 'igs-tile',
        url: '/igs/rest/services/Tile/湖北省_4326_normal_3-10/TileServer',
        thumbnail: './images/services/commonLayers/hubei4326Tile.png',
        state: 0
      },
      {
        id: 'hubei4326VectorTile',
        title: '湖北省4326矢量瓦片',
        type: 'igs-vector-tile',
        url: '/igs/rest/services/VectorTile/湖北省4326矢量瓦片/VectorTileServer',
        thumbnail: './images/services/commonLayers/hubei4326VectorTile.png',
        state: 0
      },
      {
        id: 'hubei4326WMS',
        title: '湖北省4326WMS',
        type: 'wms',
        url: '/igs/rest/services/Map/湖北省4326/WMSServer',
        thumbnail: './images/services/commonLayers/hubei4326WMS.png',
        state: 0
      },
      {
        id: 'hubei4326WMTS',
        title: 'HuBei_4326WMTS',
        type: 'wmts',
        url: '/igs/rest/services/Tile/HuBei_4326/WMTSServer',
        thumbnail: './images/services/commonLayers/hubei4326WMTS.png',
        state: 0
      },
      {
        id: 'hubei4326ArcGISMapDoc',
        title: '湖北省4326ArcGIS地图文档',
        type: 'arcgis-map-image',
        url: '/igs/rest/services/Map/湖北省4326/arcgis/MapServer',
        extensionOptions: {
          // 关闭加载图层后默认开启拾取
          enablePickFeatures: false
        },
        thumbnail: './images/services/commonLayers/hubei4326ArcGISMapDoc.png',
        state: 0
      },
      {
        id: 'world',
        title: '世界影像',
        type: 'igs-image',
        url: '/igs/rest/services/Image/world/ImageServer',
        thumbnail: './images/services/commonLayers/world.png',
        state: 0
      }
    ]
  },
  {
    id: 'baseLayers',
    title: '底图',
    icon: 'baseLayers',
    children: [
      {
        id: 'tiandituImg',
        title: '天地图影像',
        type: 'wmts',
        url: 'http://t6.tianditu.gov.cn/img_c/wmts',
        thumbnail: './images/services/baseLayers/tiandituImg.png',
        state: 1,
        tokenKey: 'tk',
        tokenValue: window.SERVERS_CONFIG.TIANDITU_TOKEN
      }
    ]
  },
  {
    id: 'terrainLayers',
    title: '地形',
    icon: 'terrainLayers',
    children: [
      {
        id: 'hubeiTerrain',
        title: '湖北地形',
        type: 'terrain',
        url: '/3DData/TerrainCache/HubeiTerrain/',
        sourceType: 'file',
        thumbnail: './images/services/terrainLayers/hubeiTerrain.png',
        state: 0,
        jump: {
          center: [113.78, 29.47, 5000],
          orientation: {
            heading: 6.283185307179586,
            pitch: -1.5707963267948966,
            roll: 0
          }
        },
        // 请求法向量
        requestVertexNormals: true
      },
      {
        id: 'taiwanTerrain',
        title: '台湾地形',
        type: 'igs-scene',
        url: '/igs/rest/services/Scene/TwTerrain/SceneServer',
        thumbnail: './images/services/terrainLayers/taiwanTerrain.png',
        state: 0,
        jump: {
          center: [121.0076, 23.3814, 9000.0],
          orientation: {
            pitch: -0.6109
          }
        },
        scenes: [
          {
            // 设置子图层初始化参数
            sublayers: [
              {
                // 子图层id
                id: '0',
                // 子图层初始化参数
                extensionOptions: {
                  // 请求法向量
                  requestVertexNormals: true
                }
              }
            ]
          }
        ]
      }
    ]
  }
]
