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
        id: 'zondyBuilding',
        title: '中地大楼',
        type: 'm3d-cache',
        url: '/3DData/ModelCache/M3D/1.0/ZondyFaceModels/ZondyFaceModels.mcj',
        sourceType: 'file',
        thumbnail: './images/services/commonLayers/zondyBuilding.png',
        state: 0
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
        id: 'wuhan4547Tile',
        title: '武汉市4547瓦片服务',
        type: 'igs-tile',
        url: '/igs/rest/services/Tile/武汉市_4547_custom_1-10/TileServer',
        thumbnail: './images/services/commonLayers/wuhan4547Tile.png',
        state: 0
      },
      {
        id: 'hubei4326FeatureV2a',
        title: '湖北省4326要素服务V2a',
        type: 'igs-feature',
        url: '/igs/rest/services/Map/湖北省4326/FeatureServer/0',
        thumbnail: './images/services/commonLayers/hubei4326FeatureV2.png',
        state: 0
      },
      {
        id: 'hubei4326FeatureV2b',
        title: '湖北省4326要素服务V2b',
        type: 'igs-feature',
        url: '/igs/rest/services/system/ResourceServer',
        gdbp: 'gdbp://MapGISLocalPlus/湖北省/ds/行政区/sfcls/湖北省市级区划',
        thumbnail: './images/services/commonLayers/hubei4326FeatureV2.png',
        state: 0
      },
      {
        id: 'hubei4326FeatureV1a',
        title: '湖北省4326要素服务V1a',
        type: 'igs-feature',
        url: '/igs/rest/mrfs/docs/Map:湖北省4326',
        sublayerId: '0',
        thumbnail: './images/services/commonLayers/hubei4326Feature.png',
        state: 0
      },
      {
        id: 'hubei4326FeatureV1b',
        title: '湖北省4326要素服务V1b',
        type: 'igs-feature',
        url: '/igs/rest/mrfs/layer',
        gdbp: 'gdbp://MapGISLocalPlus/湖北省/ds/行政区/sfcls/湖北省市级区划',
        renderMode: 'server',
        thumbnail: './images/services/commonLayers/hubei4326Feature.png',
        state: 0
      },
      {
        id: 'hkPOI',
        title: '香港标注',
        type: 'igs-scene',
        url: '/igs/rest/g3d/Scene:HkPOI',
        thumbnail: './images/services/commonLayers/hkPOI.png',
        state: 0,
        jump: {
          center: [114.164222, 22.402165, 1000],
          orientation: {
            heading: 1.5708,
            pitch: -0.1745,
            roll: 0
          }
        }
      },
      {
        id: 'dayanta',
        title: '大雁塔',
        type: 'igs-scene',
        url: '/igs/rest/services/Scene/DaYanTa-M3D/SceneServer',
        thumbnail: './images/services/commonLayers/dayanta.png',
        state: 0,
        jump: {
          center: [108.9587, 34.218, 680]
        }
      },
      {
        id: 'world',
        title: 'world',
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
  }
]
