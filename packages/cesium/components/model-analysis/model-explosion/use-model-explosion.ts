import { watch, reactive, toRefs, computed, onDeactivated, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import { ExplosionGroupType, ExplosionAxis } from './types'
import type { ModelExplosionProps, ModelExplosionEmits } from './types'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { useLayers } from '@mapgis/webclient-vue3-common-hooks'
import { message } from '@mapgis/webclient-vue3-ui-utils'

interface DataSourceItem {
  field: string
  translate: string
}

interface FieldItem {
  field: string
  type: string
}

export const useModelExplosion = (
  props: ModelExplosionProps,
  emit: SetupContext<ModelExplosionEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { Cesium, viewer, sceneViewCesium } = useScene()
  const { getInnerLayer, getLayerById, getInnerLayerByParent } = useLayers(sceneViewCesium)

  // 状态数据
  const state = reactive({
    // 爆炸距离
    explosionDistance: props.explosionDistance,
    // 爆炸方向
    explosionDirection: props.explosionDirection,
    // 选中的图层id列表
    checkedLayerIds: [],
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.IGSScene, LayerType.cesium3DTilesModelCache],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSubM3DCache],
    // 分组方式
    explosionGroupType: ExplosionGroupType.Unique,
    // 分段数
    segments: 0,
    // 最大分段数
    maxSegments: 0,
    // 是否允许设置分段
    enableExplosionGroup: true,
    // 爆炸分组字段列表
    explosionFieldList: [] as FieldItem[],
    // 爆炸分组字段
    explosionField: '',
    // 爆炸方式设置数据源
    explosionFieldsDataSource: [] as DataSourceItem[]
  })

  // 选中的图层innerLayer
  let analysisInnerLayers = []

  // 爆炸分析对象
  let currentExplosionAnalysis = null

  // 当前要素列表
  let cureentFeatureList

  // features的长度（旧值）
  let previousFeaturesLength = 0

  // 表格配置项
  const explosionFieldsColumns = [
    {
      title: '平移向量',
      dataIndex: 'translate',
      key: 'translate',
      width: 95,
      align: 'center'
    },
    {
      dataIndex: 'field',
      key: 'field',
      width: 100,
      align: 'center'
    },
    {
      title: '操作',
      key: 'action',
      align: 'center'
    }
  ]

  /**
   * 是否允许分析按钮点击
   */
  const enableAnalysis = computed(() => {
    return state.checkedLayerIds.length > 0
  })

  /**
   * 爆炸方向，爆炸距离，爆炸类型，爆炸分段数改变后重新设置爆炸源
   */
  watch(
    [
      () => state.explosionDirection,
      () => state.explosionDistance,
      () => state.explosionGroupType,
      () => state.segments
    ],
    _setExplosionDataSource
  )

  /**
   * 爆炸字段改变
   */
  watch(
    () => state.explosionField,
    (newValue: string) => {
      _handleExplosionFieldChange(newValue)
    }
  )

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 执行爆炸分析
   */
  function analysis() {
    if (!state.explosionField) {
      return message.error('该数据不支持爆炸分析')
    }

    if (!currentExplosionAnalysis) {
      currentExplosionAnalysis = _createAnalysis()
    }

    switch (state.explosionGroupType) {
      case ExplosionGroupType.Unique:
        _handleExplosionUnique()
        break
      case ExplosionGroupType.Range:
        _handleExplosionRange()
        break
    }
  }

  /**
   * 清除状态
   */
  function clearState() {
    if (currentExplosionAnalysis && analysisInnerLayers) {
      currentExplosionAnalysis.resetExplosionByField(analysisInnerLayers)
      currentExplosionAnalysis = null
    }
  }

  /**
   * 图层选择变化
   */
  async function handleLayerChange() {
    analysisInnerLayers = layerSelectRef.value.getSelectInnerLayers()

    // 重置字段列表
    state.explosionFieldList = []

    // 并行处理所有图层
    const featureLists = await Promise.all(analysisInnerLayers.map(layer => _getM3DFeatures(layer._root?.children)))

    // 合并所有结果
    cureentFeatureList = featureLists.flat()

    // 设置分组字段
    _setExplosionField()

    // 设置爆炸数据源
    _setExplosionDataSource()
  }

  /**
   * 删除行数据
   */
  function handleDeleteRow(index: number) {
    state.explosionFieldsDataSource.splice(index, 1)
  }

  /**
   * 添加行数据
   */
  function handleAddRow(record, index: number) {
    state.explosionFieldsDataSource.splice(index, 0, record)
  }

  /**
   * 对图层选择器进行额外的筛选函数，筛选支持M3D2.0及以上版本格式、3DTils1.0和3DTiles1.1版本格式
   */
  function filterLayerCallBack(parentLayerId: string, layerId?: string) {
    const layer = getLayerById(parentLayerId)
    // 支持3DTils1.0和3DTiles1.1版本格式
    if (layer && layer.type == LayerType.cesium3DTilesModelCache) {
      return true
    }

    // 支持M3D2.0及以上版本格式
    const innerLayer = _getInnerLayerByParentId(parentLayerId, layerId)
    return innerLayer?.version && innerLayer?.version.startsWith('2.')
  }

  /**
   * @description 获取InnerLayer
   * @param parentId 一级父节点layerid
   * @param id 自身layerid
   * @returns innerlayer
   */
  function _getInnerLayerByParentId(parentId: string, id?: string) {
    const layer = getLayerById(parentId)
    let innerLayer

    if (!id) {
      innerLayer = getInnerLayer(layer)
    } else {
      innerLayer = getInnerLayerByParent(layer, id)
      if (Array.isArray(innerLayer)) {
        innerLayer = innerLayer[0]
      }
    }

    return innerLayer
  }

  /**
   * 设置爆炸数据源
   */
  function _setExplosionDataSource() {
    const axis = state.explosionDirection
    const fieldSet = new Set()

    const processedFeatures = cureentFeatureList
      .sort((a, b) => a.center[axis] - b.center[axis])
      .reduce((result, feature) => {
        const field = feature.properties[state.explosionField]
        // 过滤掉没有 field 值的项，并进行去重
        if (field !== undefined && !fieldSet.has(field)) {
          fieldSet.add(field)
          result.push({
            field
          })
        }
        return result
      }, [])

    if (state.explosionGroupType === ExplosionGroupType.Range) {
      // 设置分组数
      if (previousFeaturesLength !== processedFeatures.length) {
        state.maxSegments = processedFeatures.length
        state.segments = Math.ceil(state.maxSegments / 2)
      }
      // 保存要素长度旧值
      previousFeaturesLength = processedFeatures.length

      // 设置单值模式下的数据源
      _setExplosionDataSourceByRange(processedFeatures)
    } else {
      // 设置分段模式下的数据源
      _setExplosionDataSourceByUnique(processedFeatures)
    }
  }

  /**
   * 单值模式下的数据源处理
   */
  function _setExplosionDataSourceByUnique(processedFeatures) {
    // 找到中间元素
    const middleIndex = Math.floor(processedFeatures.length / 2)
    // 为每个元素计算基于位置的爆炸距离
    state.explosionFieldsDataSource = processedFeatures.map((feature, index) => {
      // 计算与中间元素的索引距离
      const indexDistance = index - middleIndex
      // 每间隔一个元素增加一定距离
      const translate = _getTranslate(indexDistance * state.explosionDistance)

      return {
        ...feature,
        translate
      }
    })
  }

  /**
   * 处理爆炸字段发生改变
   */
  function _handleExplosionFieldChange(val: string) {
    const fieldItem = state.explosionFieldList.find(item => item.field === val)

    // 分段类型只支持字段为number的情况
    if (fieldItem && fieldItem.type !== 'number') {
      state.explosionGroupType = ExplosionGroupType.Unique
      state.enableExplosionGroup = false
    } else {
      state.enableExplosionGroup = true
    }

    // 设置爆炸数据源
    _setExplosionDataSource()
  }

  /**
   * 分段模式下的数据源处理
   */
  function _setExplosionDataSourceByRange(processedFeatures) {
    const minValue = Math.min(...processedFeatures.map(item => item.field))
    const maxValue = Math.max(...processedFeatures.map(item => item.field))

    const interVal = Math.ceil((maxValue - minValue + 1) / state.segments)
    const middleSegment = Math.floor(state.segments / 2)

    state.explosionFieldsDataSource = Array.from({ length: state.segments }, (_, index) => {
      const start = minValue + index * interVal
      const end = Math.min(minValue + (index + 1) * interVal, maxValue)
      const translate = _getTranslate((index - middleSegment) * state.explosionDistance)

      return {
        field: `[${start}~${end})`,
        translate
      }
    })
  }

  /**
   * 获取移动向量值
   */
  function _getTranslate(distance: number) {
    switch (state.explosionDirection) {
      case ExplosionAxis.X:
        return `${distance},0,0`
      case ExplosionAxis.Y:
        return `0,${distance},0`
      case ExplosionAxis.Z:
        return `0,0,${distance}`
    }
  }

  /**
   * 设置爆炸字段
   */
  function _setExplosionField() {
    if (!analysisInnerLayers) {
      return
    }

    if (state.explosionField && state.explosionFieldList.find(item => item.field === state.explosionField)) {
      return
    }

    if (state.explosionFieldList?.length) {
      state.explosionField = state.explosionFieldList[0].field
    }
  }

  /**
   * 单值方式爆炸
   */
  function _handleExplosionUnique() {
    const valueGroups = state.explosionFieldsDataSource.map((item: DataSourceItem) => {
      const [x, y, z] = item.translate.split(',')
      const direction = new Cesium.Cartesian3(x, y, z)

      return {
        value: item.field,
        direction
      }
    })

    currentExplosionAnalysis.explosionByField(analysisInnerLayers, {
      // 过滤数据
      valueGroups,
      // 过滤类型
      type: 'unique',
      // 过滤字段
      field: state.explosionField
    })
  }

  /**
   * 分段方式爆炸
   */
  function _handleExplosionRange() {
    const valueGroups = state.explosionFieldsDataSource.map((item: DataSourceItem) => {
      const [x, y, z] = item.translate.split(',')
      const direction = new Cesium.Cartesian3(x, y, z)
      const { start, end } = _parseRangeString(item.field) || {}

      return {
        start,
        end,
        direction
      }
    })

    currentExplosionAnalysis.explosionByField(analysisInnerLayers, {
      // 过滤数据
      valueGroups,
      // 过滤类型
      type: 'range',
      field: state.explosionField
    })
  }

  /**
   * 从区间字符串中提取起始和结束值
   * @param rangeString 区间字符串，如 "[2,4)"
   * @returns 包含起始值和结束值的对象
   */
  function _parseRangeString(rangeString: string): { start: number; end: number } | null {
    try {
      // 移除空格
      const cleanString = rangeString.replace(/\s/g, '')

      // 检查格式是否正确
      if (!cleanString.startsWith('[') || !cleanString.endsWith(')')) {
        return null
      }

      // 提取中间的内容
      const content = cleanString.substring(1, cleanString.length - 1)
      const parts = content.split('~')

      if (parts.length !== 2) {
        return null
      }

      const start = parseFloat(parts[0])
      const end = parseFloat(parts[1])

      // 检查是否为有效数字
      if (isNaN(start) || isNaN(end)) {
        return null
      }

      return { start, end }
    } catch (error) {
      console.error('解析区间字符串时出错:', error)
      return null
    }
  }

  /**
   * 创建分析对象
   * @returns 分析对象
   */
  function _createAnalysis() {
    return new Cesium.ModelExplosion(viewer)
  }

  /**
   * 计算包围盒中心点（在笛卡尔坐标系中）
   */
  function _calculateBoxCenter(boundingVolume) {
    if (boundingVolume?._orientedBoundingBox) {
      // 使用 oriented bounding box 的中心点
      return boundingVolume._orientedBoundingBox.center
    } else if (boundingVolume?._boundingSphere) {
      // 使用 bounding sphere 的中心点
      return boundingVolume._boundingSphere.center
    }
    return null
  }

  /**
   * 从M3D中获取要素
   */
  async function _getM3DFeatures(childrenArray) {
    if (!childrenArray?.length) {
      return []
    }

    const results = []
    for (const m3dObj of childrenArray) {
      if (m3dObj.children && m3dObj.children.length > 0) {
        const childFeatures = await _getM3DFeatures(m3dObj.children)
        results.push(...childFeatures)
      } else {
        if (!m3dObj._content) {
          continue
        }

        // 获取包围盒中心点
        const center = _calculateBoxCenter(m3dObj._boundingVolume)
        const contentFeatures = _getContentFeatures(m3dObj._content)

        if (!contentFeatures?.length) {
          continue
        }

        // 顺序处理每个 feature
        for (const feature of contentFeatures) {
          try {
            // 由于feature.getPropertyIds可能是promise, 也可能不是，因此统一处理
            const featureProperty = await Promise.resolve(feature.getPropertyIds())

            if (featureProperty?.length) {
              const properties = {}
              for (const item of featureProperty) {
                const propertyValue = await Promise.resolve(feature.getProperty(item))

                // 过滤不存在的属性
                if (propertyValue !== undefined) {
                  properties[item] = propertyValue

                  // 处理属性字段列表
                  if (!state.explosionFieldList.find(option => option.field === item)) {
                    state.explosionFieldList.push({ field: item, type: typeof propertyValue })
                  }
                }
              }

              results.push({
                type: 'Feature',
                center,
                properties
              })
            }
          } catch (error) {
            console.error('处理要素时出错:', error)
          }
        }
      }
    }

    return results
  }

  /**
   * 获取全部瓦片对应的要素
   */
  function _getContentFeatures(content) {
    const contentArray = content._contents

    if (contentArray && contentArray.length > 0) {
      return contentArray.flatMap(item => _getContentFeatures(item))
    } else {
      // 确保始终返回数组
      return content?.batchTable?._features || []
    }
  }

  return {
    ...toRefs(state),
    explosionFieldsColumns,
    // 计算属性
    enableAnalysis,
    // 方法
    analysis,
    clearState,
    handleAddRow,
    handleDeleteRow,
    handleLayerChange,
    filterLayerCallBack
  }
}
