import { computed, onDeactivated, onMounted, onUnmounted, reactive, toRefs, watch, watchEffect, shallowRef } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeFilterProps, AttributeFilterEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { LayerService } from '@mapgis/webclient-vue3-common-utils'
import { findLayerByIdAsync, isSublayer, createLayerService } from '@mapgis/webclient-vue3-common-utils'
import {
  parseSQLExpression,
  expressionToSQL,
  createCompoundExpression,
  createBaseExpression,
  createLogicalExpressionGroup
} from './attribute-filter-expression'

export const useAttributeFilter = (
  props: AttributeFilterProps,
  emit: SetupContext<AttributeFilterEmits>['emit'],
  layerSelectRef
) => {
  const { zondy, map } = useView()
  const { LayerType, SubLayerType } = zondy.enum

  const state = reactive({
    // 选择的图层ID
    selectedLayerId: '',
    // 图层ID
    layerId: props.layerId,
    // 子图层ID
    sublayerId: props.sublayerId,
    // 过滤表达式（字符串类型）
    filterExpression: '',
    // 符合表达式（对象类型）
    compoundExpression: parseSQLExpression(props.filterExpression),
    // 字段列表
    fields: [],
    // 图层类型列表
    layerTypes: [LayerType.ArcGISMapImage, LayerType.IGSMapImage, LayerType.IGSFeature],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.ArcGISMapImageSub, SubLayerType.IGSMapImageSub]
  })

  // 当前进行属性过滤的图层
  const attributeFilterLayer = shallowRef(props.layer)

  // 图层服务
  const layerService = shallowRef<LayerService>(null)

  // 属性过滤的图层名
  const attributeFilterLayerTitlePair = computed(() => {
    if (attributeFilterLayer.value) {
      if (isSublayer(attributeFilterLayer.value, zondy)) {
        return {
          title: attributeFilterLayer.value.title,
          tip: `${attributeFilterLayer.value.layer.title}/${attributeFilterLayer.value.title}`
        }
      } else {
        return {
          title: attributeFilterLayer.value.title,
          tip: attributeFilterLayer.value.title
        }
      }
    }

    return null
  })

  // 当前是否能够进行属性过滤
  const attributeFilterEnabled = computed(() => {
    return !!attributeFilterLayer.value
  })

  // 是否显示图层选择器
  const showLayerSelect = computed(() => {
    if (props.layer) {
      return false
    }

    if (props.layerId && props.layerId !== '') {
      return false
    }

    return true
  })

  // 监听layerId、sublayerId的变化
  watch([() => props.layerId, () => props.sublayerId], () => {
    _init()
  })

  // 监听props.layer属性发生变化
  watch(
    () => props.layer,
    () => {
      attributeFilterLayer.value = props.layer
      _init()
    }
  )

  watchEffect(async () => {
    // 清除上一次的记录
    _clearLastRecord()

    if (!attributeFilterLayer.value) {
      return
    }

    // 图层服务创建
    layerService.value = createLayerService(attributeFilterLayer.value)

    // 获取字段信息
    state.fields = await layerService.value.getFields()
  })

  watch(
    () => state.compoundExpression,
    () => {
      state.filterExpression = expressionToSQL(state.compoundExpression)
    },
    {
      immediate: true,
      deep: true
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  onUnmounted(() => {
    clearState()
  })

  onDeactivated(() => {
    clearState()
  })

  /**
   * 清除状态
   */
  function clearState() {}

  /**
   * 应用
   */
  function apply() {
    emit('update:filterExpression', state.filterExpression)
    emit('submit', state.filterExpression)
  }

  /**
   * 重置
   */
  function reset() {
    state.compoundExpression = parseSQLExpression(props.filterExpression)
    state.filterExpression = expressionToSQL(state.compoundExpression)

    emit('update:filterExpression', state.filterExpression)
    emit('submit', state.filterExpression)
  }

  /**
   * 图层选择器change事件
   */
  function handleLayerSelectChange() {
    attributeFilterLayer.value = layerSelectRef.value.getSelectLayers()[0]
    _init()

    // 图层切换后重新初始化compoundExpression
    state.compoundExpression = createCompoundExpression('AND', [])
  }

  /**
   * 添加表达式
   */
  function handleAddExpression() {
    const baseExpression = createBaseExpression()

    state.compoundExpression.activeId = baseExpression.id
    state.compoundExpression.expressions.push(baseExpression)
  }

  /**
   * 添加表达式组
   */
  function handleAddExpressionGroup() {
    const expressions = []

    expressions.push(createBaseExpression())

    const logicExpressionGroup = createLogicalExpressionGroup('AND', expressions)
    logicExpressionGroup.activeId = expressions[0].id

    state.compoundExpression.activeId = logicExpressionGroup.id
    state.compoundExpression.expressions.push(logicExpressionGroup)
  }

  /**
   * 删除指定索引的表达式
   * @param index 索引
   */
  function handleDeleteExpression(index) {
    state.compoundExpression.expressions.splice(index, 1)
  }

  /**
   * 清空所有表达式
   */
  function handleClearExpressions() {
    state.compoundExpression = createCompoundExpression('AND', [])
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  function _init() {
    // 如果有layer对象则直接使用
    if (!attributeFilterLayer.value) {
      findLayerByIdAsync({
        layerId: props.layerId,
        sublayerId: props.sublayerId,
        map,
        callback: layer => {
          attributeFilterLayer.value = layer
        }
      })
    }
  }

  /**
   * 清除上一次queryServer
   */
  function _clearLastRecord() {
    state.fields = []
    layerService.value = null
  }

  return {
    ...toRefs(state),
    layerService,
    // 下面是计算属性
    attributeFilterLayerTitlePair,
    attributeFilterEnabled,
    showLayerSelect,
    // 下面是方法
    clearState,
    apply,
    reset,
    handleLayerSelectChange,
    handleAddExpression,
    handleAddExpressionGroup,
    handleDeleteExpression,
    handleClearExpressions
  }
}
