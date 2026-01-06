import { ref, watch, provide, onMounted, onUnmounted, shallowRef, useAttrs } from 'vue'
import type { SetupContext } from 'vue'
import type { WebMapProps, WebMapEmits } from './types'
import { zondy, Point, ViewEventType } from '@mapgis/webclient-common'
import { MapViewLeaflet } from '@mapgis/webclient-leaflet-plugin'
import { useStatusbar } from '@mapgis/webclient-vue3-leaflet-hooks'
import L from '@mapgis/leaflet'
import '@mapgis/leaflet/dist/leaflet.css'

export const useWebMap = (props: WebMapProps, emit: SetupContext<WebMapEmits>['emit']) => {
  const { createStatusbar } = useStatusbar()
  const attrs = useAttrs()

  const initialized = ref(false)
  const selfCenter = ref<Point>(undefined)
  let mapViewLeaflet

  // 在 setup 顶层定义响应式引用
  const zondyRef = shallowRef(null)
  const LRef = shallowRef(null)
  const mapViewLeafletRef = shallowRef(null)
  const mapRef = shallowRef(null)

  // 提供依赖注入
  provide('zondy', zondyRef)
  provide('L', LRef)
  provide('mapViewLeaflet', mapViewLeafletRef)
  provide('map', mapRef)

  watch(
    () => props.center,
    () => {
      if (props.center instanceof Array) {
        selfCenter.value = new Point({ coordinates: props.center })
      } else {
        selfCenter.value = props.center
      }
      if (mapViewLeaflet) {
        mapViewLeaflet.setCenter(selfCenter.value)
      }
    },
    { immediate: true }
  )

  watch(
    () => props.map,
    val => {
      if (!val) return
      if (mapViewLeaflet) {
        mapViewLeaflet.setMap(val)
      }
    }
  )

  watch(
    () => props.extent,
    val => {
      if (mapViewLeaflet) {
        mapViewLeaflet.setExtent(val)
      }
    }
  )

  watch(
    () => props.scale,
    val => {
      if (mapViewLeaflet) {
        mapViewLeaflet.setScale(val)
      }
    }
  )

  watch(
    () => props.zoom,
    val => {
      if (mapViewLeaflet) {
        mapViewLeaflet.setZoom(val)
      }
    }
  )

  onMounted(() => {
    init()
  })

  onUnmounted(() => {
    if (mapViewLeaflet) {
      mapViewLeaflet.destroy()
      mapViewLeaflet = null
    }
  })

  function init() {
    mapViewLeaflet = new MapViewLeaflet({
      zoomControl: false,
      ...props,
      ...attrs,
      map: props.map,
      center: selfCenter.value,
      viewId: props.viewId
    })

    // 更新响应式引用的值
    zondyRef.value = zondy
    LRef.value = L
    mapViewLeafletRef.value = mapViewLeaflet
    mapRef.value = mapViewLeaflet.map

    // 初始化状态栏
    if (props.statusbar) {
      createStatusbar(mapViewLeaflet)
    }

    // 完成初始化
    initialized.value = true

    mapViewLeaflet.on(ViewEventType.loaded, _handleViewLoaded)

    // 发送初始化事件
    emit('initialized', {
      zondy,
      L,
      mapViewLeaflet,
      map: mapViewLeaflet.map
    })
  }

  /**
   * 视图加载完成事件
   */
  function _handleViewLoaded() {
    // 发送已加载事件
    emit('load', {
      zondy,
      L,
      mapViewLeaflet,
      map: mapViewLeaflet.map
    })
  }

  return { initialized }
}
