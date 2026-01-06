import { ref, watch, provide, onMounted, onUnmounted, shallowRef } from 'vue'
import type { SetupContext } from 'vue'
import type { WebMapProps, WebMapEmits } from './types'
import { zondy, Point, ViewEventType } from '@mapgis/webclient-common'
import { MapViewMapboxgl } from '@mapgis/webclient-mapboxgl-plugin'
import { useStatusbar } from '@mapgis/webclient-vue3-mapboxgl-hooks'
import mapboxgl from '@mapgis/mapbox-gl'
import '@mapgis/mapbox-gl/dist/mapbox-gl.css'

export const useWebMap = (props: WebMapProps, emit: SetupContext<WebMapEmits>['emit']) => {
  const { createStatusbar } = useStatusbar()

  const initialized = ref(false)
  const selfCenter = ref<Point>(undefined)
  let mapViewMapboxgl

  // 在 setup 顶层定义响应式引用
  const zondyRef = shallowRef(null)
  const mapboxglRef = shallowRef(null)
  const mapViewMapboxglRef = shallowRef(null)
  const mapRef = shallowRef(null)

  // 提供依赖注入
  provide('zondy', zondyRef)
  provide('mapboxgl', mapboxglRef)
  provide('mapViewMapboxgl', mapViewMapboxglRef)
  provide('map', mapRef)

  watch(
    () => props.center,
    () => {
      if (props.center instanceof Array) {
        selfCenter.value = new Point({ coordinates: props.center })
      } else {
        selfCenter.value = props.center
      }
      if (mapViewMapboxgl) {
        mapViewMapboxgl.setCenter(selfCenter.value)
      }
    },
    { immediate: true }
  )

  watch(
    () => props.map,
    val => {
      if (!val) return
      if (mapViewMapboxgl) {
        mapViewMapboxgl.setMap(val)
      }
    }
  )

  watch(
    () => props.extent,
    val => {
      if (mapViewMapboxgl) {
        mapViewMapboxgl.setExtent(val)
      }
    }
  )

  watch(
    () => props.scale,
    val => {
      if (mapViewMapboxgl) {
        mapViewMapboxgl.setScale(val)
      }
    }
  )

  watch(
    () => props.zoom,
    val => {
      if (mapViewMapboxgl) {
        mapViewMapboxgl.setZoom(val)
      }
    }
  )

  onMounted(() => {
    init()
  })

  onUnmounted(() => {
    if (mapViewMapboxgl) {
      mapViewMapboxgl.destroy()
      mapViewMapboxgl = null
    }
  })

  function init() {
    mapViewMapboxgl = new MapViewMapboxgl({
      ...props,
      map: props.map,
      center: selfCenter.value,
      viewId: props.viewId
    })

    // 更新响应式引用的值
    zondyRef.value = zondy
    mapboxglRef.value = mapboxgl
    mapViewMapboxglRef.value = mapViewMapboxgl
    mapRef.value = mapViewMapboxgl.map

    // 初始化状态栏
    if (props.statusbar) {
      createStatusbar(mapViewMapboxgl)
    }

    // 完成初始化
    initialized.value = true

    mapViewMapboxgl.on(ViewEventType.loaded, _handleViewLoadedEvent)

    // 发送初始化事件
    emit('initialized', {
      zondy,
      mapboxgl,
      mapViewMapboxgl,
      map: mapViewMapboxgl.map
    })
  }

  function _handleViewLoadedEvent() {
    // 发送已加载事件
    emit('load', {
      zondy,
      mapboxgl,
      mapViewMapboxgl,
      map: mapViewMapboxgl.map
    })
  }

  return { initialized }
}
