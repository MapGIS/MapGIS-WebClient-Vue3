import { computed, reactive, toRefs, watch, onMounted } from 'vue'
import type { SetupContext } from 'vue'
import type { AttributeTableListProps, AttributeTableListEmits } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import type { GroupLayerService } from '@mapgis/webclient-vue3-common-utils'
import { createLayerService, createGroupLayerService } from '@mapgis/webclient-vue3-common-utils'

export const useAttributeTableList = (
  props: AttributeTableListProps,
  emit: SetupContext<AttributeTableListEmits>['emit']
) => {
  // Here void operator is used to avoid TypeScript's used variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, getViewContainer } = useView()

  const { LayerType } = zondy.enum

  const state = reactive({
    // 当前激活的tab页
    activeTabKey: undefined,
    // 加载中
    loading: true,
    // 是否可导出
    exportable: false,
    maskShow: false,
    maskText: '正在导出中, 请稍等...'
  })

  // 图层服务
  let groupLayerService: GroupLayerService

  const getLayerProperty = computed(() => {
    return (layer, property) => {
      return layer[property]
    }
  })

  const maskParentDivElement = computed(() => {
    return getViewContainer()
  })

  watch(
    () => props.layerParams,
    () => {
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  async function handleExport() {
    if (groupLayerService) {
      state.maskShow = true
      await groupLayerService.exportAttributes(
        { geometry: props.layerParams.geometry, distance: props.layerParams.distance },
        { f: 'csv' }
      )
      state.maskShow = false
    }
  }

  function _init() {
    // 创建组图层服务对象
    groupLayerService = createGroupLayerService(props.layerParams.layer)
    // 如果组图层服务对象创建成功，则允许导出
    // ArcGIS地图服务没有多图层要素导出接口，不显示导出按钮
    state.exportable = groupLayerService && groupLayerService.layer.type !== LayerType.ArcGISMapImage

    // 获取有数据的tab页
    _getActiveTabKey()
  }

  /**
   * 获取默认激活的tab页
   */
  async function _getActiveTabKey() {
    const { layerParams } = props

    for (const sublayer of layerParams.sublayers) {
      try {
        // 构造查询选项
        const queryOptions = {
          geometry: sublayer.geometry,
          distance: sublayer.distance,
          attributeFilter: sublayer.attributeFilter,
          fieldList: sublayer.fieldList
        }

        // 图层服务创建
        const layerService = createLayerService(sublayer.layer)

        // 查询总数
        const totalCount = await layerService.queryFeaturesCount(queryOptions)

        if (totalCount) {
          state.activeTabKey = getLayerProperty.value(sublayer.layer, 'id')
          state.loading = false
          return
        }
      } catch (error) {}
    }

    // 若子图层都没有数据也取消loading状态,默认激活第一个tab页
    state.loading = false
  }

  return {
    ...toRefs(state),
    getLayerProperty,
    maskParentDivElement,
    handleExport
  }
}
