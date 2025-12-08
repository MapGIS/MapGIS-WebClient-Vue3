import { reactive, toRefs, computed, watch, onMounted, onUnmounted } from 'vue'
import type { SetupContext } from 'vue'
import type { ScaleProps, ScaleEmits } from './types'
import { ScaleUnitEnum } from './types'
import { ViewEventType } from '@mapgis/webclient-common'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import { EngineEnum } from '@mapgis/webclient-vue3-common-utils'

export const useScale = (props: ScaleProps, emit: SetupContext<ScaleEmits>['emit'], scaleRef) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { viewState } = useView()

  // 状态数据
  const state = reactive({
    maxWidth: props.maxWidth || 100,
    unit: props.unit || 'metric'
  })

  /*
   * Approximate radius of the earth in meters.
   * Uses the WGS-84 approximation. The radius at the equator is ~6378137 and at the poles is ~6356752. https://en.wikipedia.org/wiki/World_Geodetic_System#WGS84
   * 6371008.8 is one published "average radius" see https://en.wikipedia.org/wiki/Earth_radius#Mean_radius, or ftp://athena.fsv.cvut.cz/ZFG/grs80-Moritz.pdf p.4
   */
  const earthRadius = 6371008.8

  // 视图容器
  const viewContainer = computed(() => {
    let container

    if (viewState.engine === EngineEnum.MapboxGL) {
      container = viewState.view.getInnerView().getContainer()
    } else if (viewState.engine === EngineEnum.Leaflet) {
      container = viewState.view.getInnerView().getContainer().parentElement
    } else if (viewState.engine === EngineEnum.Cesium) {
      container = viewState.view.getInnerView().container
    }

    return container
  })

  watch(
    () => state.unit,
    () => {
      _updateScale()
    }
  )

  onMounted(() => {
    viewState.view.on(ViewEventType.viewChange, _updateScale)
    _updateScale()
  })

  onUnmounted(() => {
    viewState.view.off(ViewEventType.viewChange, _updateScale)
  })

  /**
   * @description 更新比例尺
   */
  function _updateScale() {
    // A horizontal scale is imagined to be present at center of the map container with maximum length (Default) as 100px.
    // Using spherical law of cosines approximation, the real distance is found between the two coordinates.
    // 1、取参考点：
    const maxWidth = state.maxWidth
    // 以地图容器中心高度线为基准线
    const y = viewContainer.value.clientHeight / 2
    // 在水平方向选取两点：
    // 起点：(x, y)，其中 x = containerWidth/2 - maxWidth/2
    // 终点：(x + maxWidth, y)（maxWidth 为比例尺控件的最大宽度）
    const x = viewContainer.value.clientWidth / 2 - maxWidth / 2
    const leftScreenPoint = { x, y }
    const rightScreenPoint = { x: x + maxWidth, y }

    // 2、坐标转换
    // 将两点从屏幕坐标转换为经纬度坐标
    const left = viewState.view.toMap(leftScreenPoint)
    const right = viewState.view.toMap(rightScreenPoint)

    // 3、距离计算
    // 计算两点间的大圆距离（单位：米）
    let maxMeters
    if (left && right) {
      maxMeters = _distance(
        { lng: left.coordinates[0], lat: left.coordinates[1] },
        { lng: right.coordinates[0], lat: right.coordinates[1] }
      )
    } else {
      maxMeters = 2601160.8898428814
    }

    // The real distance corresponding to 100px scale length is rounded off to
    // near pretty number and the scale length for the same is found out.
    // Default unit of the scale is based on User's locale.
    // 根据距离值动态调整单位
    if (state.unit === 'imperial') {
      const maxFeet = 3.2808 * maxMeters
      if (maxFeet > 5280) {
        const maxMiles = maxFeet / 5280
        _setScale(maxWidth, maxMiles, ScaleUnitEnum.Miles)
      } else {
        _setScale(maxWidth, maxFeet, ScaleUnitEnum.Feet)
      }
    } else if (state.unit === 'nautical') {
      const maxNauticals = maxMeters / 1852
      _setScale(maxWidth, maxNauticals, ScaleUnitEnum.NauticalMiles)
    } else if (maxMeters >= 1000) {
      _setScale(maxWidth, maxMeters / 1000, ScaleUnitEnum.Kilometers)
    } else {
      _setScale(maxWidth, maxMeters, ScaleUnitEnum.Meters)
    }
  }

  /**
   * @description 设置比例尺宽度和显示内容
   * @param maxWidth 比例尺最大宽度
   * @param maxDistance 比例尺最大长度
   * @param unit 显示单位
   */
  function _setScale(maxWidth: number, maxDistance: number, unit: string) {
    const distance = _getRoundNum(maxDistance)
    const ratio = distance / maxDistance
    scaleRef.value.style.width = `${maxWidth * ratio}px`
    scaleRef.value.innerHTML = `${distance}&nbsp;${unit}`
  }

  /**
   * @description 获取十进制整数
   * @param d
   * @returns
   */
  function _getDecimalRoundNum(d: number) {
    const multiplier = Math.pow(10, Math.ceil(-Math.log(d) / Math.LN10))
    return Math.round(d * multiplier) / multiplier
  }

  /**
   * @description 数字取整
   * @param num
   * @returns
   */
  function _getRoundNum(num: number) {
    const pow10 = Math.pow(10, `${Math.floor(num)}`.length - 1)
    let d = num / pow10

    d = d >= 10 ? 10 : d >= 5 ? 5 : d >= 3 ? 3 : d >= 2 ? 2 : d >= 1 ? 1 : _getDecimalRoundNum(d)

    return pow10 * d
  }

  /**
   * @description 计算两点之间的近似距离(单位米)
   * Uses the Haversine Formula (from R.W. Sinnott, "Virtues of the Haversine", Sky and Telescope, vol. 68, no. 2, 1984, p. 159)
   * @param lngLat1 第一个点({lng,lat})
   * @param lngLat2 第二个点({lng,lat})
   * @returns 两点间的近似距离(单位米)
   */
  function _distance(lngLat1, lngLat2) {
    const { lat, lng } = lngLat1
    const rad = Math.PI / 180
    const lat1 = lat * rad
    const lat2 = lngLat2.lat * rad
    const a = Math.sin(lat1) * Math.sin(lat2) + Math.cos(lat1) * Math.cos(lat2) * Math.cos((lngLat2.lng - lng) * rad)

    const maxMeters = earthRadius * Math.acos(Math.min(a, 1))
    return maxMeters
  }

  return {
    ...toRefs(state)
  }
}
