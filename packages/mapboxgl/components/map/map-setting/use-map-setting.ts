import { onMounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { MapSettingProps, MapSettingEmits } from './types'
import { useMap, useStatusbar } from '@mapgis/webclient-vue3-mapboxgl-hooks'
import { cloneDeep } from 'lodash-es'

export const useMapSetting = (props: MapSettingProps, emit: SetupContext<MapSettingEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { mapboxgl, mapViewMapboxgl } = useMap()
  const { createStatusbar, destroyStatusbar, isStatusbarVisible } = useStatusbar()

  const state = reactive({
    // 罗盘
    compass: props.compass,
    // 缩放
    zoom: props.zoom,
    // 状态栏
    statusbar: props.statusbar,
    // 控件位置
    navPosition: props.navPosition,
    // 控件偏移量
    navOffset: props.navOffset
  })

  // 控件实例对象
  let nav

  onMounted(() => _init())

  /**
   * 监听是否开启罗盘和缩放
   */
  watch([() => state.compass, () => state.zoom], _setNavigationControl)

  /**
   * 监听控件位置和距离的改变
   */
  watch([() => state.navPosition, () => state.navOffset], _setNavigationControlPositon)

  /**
   * 监听是否开启状态栏
   */
  watch(
    () => state.statusbar,
    val => {
      _setStatusbar(val)
    }
  )

  /**
   * 设置地图配置
   */
  function setSettingConfig(config) {
    if (config) {
      for (const key in config) {
        if (state.hasOwnProperty(key)) {
          state[key] = config[key]
        }
      }
    }
  }

  /**
   * 获取地图配置
   */
  function getSettingConfig() {
    _refresh()
    return cloneDeep(state)
  }

  /**
   * 初始化
   */
  function _init() {
    _setNavigationControl()
    _setNavigationControlPositon()
    _setStatusbar(state.statusbar)
  }

  /**
   * 刷新地图配置，并更新到state中
   */
  function _refresh() {
    state.statusbar = _getStatusbar()
  }

  /**
   * 设置状态栏显隐
   */
  function _setStatusbar(config: boolean) {
    if (config !== undefined) {
      if (config) {
        if (!isStatusbarVisible(mapViewMapboxgl)) {
          createStatusbar(mapViewMapboxgl, false)
        }
      } else {
        destroyStatusbar(mapViewMapboxgl)
      }
    }
  }

  /**
   * 获取状态栏显隐
   */
  function _getStatusbar() {
    return isStatusbarVisible(mapViewMapboxgl)
  }

  /**
   * 设置控件位置
   */
  function _setNavigationControlPositon() {
    const containerClass = `.mapboxgl-ctrl-${props.navPosition}`
    const ctrlContainer = document.querySelector(containerClass) as HTMLElement

    if (ctrlContainer && props.navOffset) {
      Object.entries(props.navOffset).forEach(([key, value]) => {
        ctrlContainer.style[`margin${_capitalize(key)}`] = typeof value === 'number' ? `${value}px` : value
      })
    }
  }

  /**
   * 首字母转大写的工具函数
   */
  function _capitalize(str: string) {
    return str.charAt(0).toUpperCase() + str.slice(1)
  }

  function _getMapboxGLMap(mapViewMapboxgl) {
    return mapViewMapboxgl.getInnerView()
  }

  /**
   * 添加控件
   */
  function _setNavigationControl() {
    const mapboxglMap = _getMapboxGLMap(mapViewMapboxgl)

    if (mapboxglMap._controls.includes(nav)) {
      mapboxglMap.removeControl(nav)
    }

    nav = new mapboxgl.NavigationControl({
      showCompass: state.compass,
      showZoom: state.zoom
    })
    mapboxglMap.addControl(nav, props.navPosition)
  }

  return { ...toRefs(state), setSettingConfig, getSettingConfig }
}
