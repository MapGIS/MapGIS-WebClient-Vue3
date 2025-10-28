import { onMounted, reactive, toRefs, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { MapSettingProps, MapSettingEmits } from './types'
import { useMap, useStatusbar } from '@mapgis/webclient-vue3-leaflet-hooks'
import { cloneDeep } from 'lodash-es'

export const useMapSetting = (props: MapSettingProps, emit: SetupContext<MapSettingEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { mapViewLeaflet } = useMap()
  const { createStatusbar, destroyStatusbar, isStatusbarVisible } = useStatusbar()

  const state = reactive({
    // 状态栏
    statusbar: props.statusbar
  })

  onMounted(() => _init())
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
        if (!isStatusbarVisible(mapViewLeaflet)) {
          createStatusbar(mapViewLeaflet, false)
        }
      } else {
        destroyStatusbar(mapViewLeaflet)
      }
    }
  }

  /**
   * 获取状态栏显隐
   */
  function _getStatusbar() {
    return isStatusbarVisible(mapViewLeaflet)
  }

  return { ...toRefs(state), setSettingConfig, getSettingConfig }
}
