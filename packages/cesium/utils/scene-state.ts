import {
  useScene,
  isDepthTestAgainstTerrainEnabled,
  setDepthTestAgainstTerrainEnabled,
  isLogarithmicDepthBufferEnabled,
  isLogarithmicDepthBufferSupported,
  setLogarithmicDepthBufferEnabled,
  getFarToNearRatio,
  setFarToNearRatio
} from '@mapgis/client-vue-cesium-utils'

export const useSceneState = () => {
  const { viewer } = useScene()

  // 之前的深度检测的状态
  let previousDepthTest = false
  // 之前的远近比
  let previousFarToNearRatio = false
  // 之前的对数深度缓冲区的状态
  let previousLogarithmicDepthBuffer = false
  // 是否存在深度检测状态的备份
  let existDepthTestBackup = false
  // 是否存在远近比的备份
  let existFarToNearRatioBackup = false
  // 是否存在对数深度缓冲区状态的备份
  let existLogarithmicDepthBufferBackup = false

  /**
   * 备份深度检测状态
   */
  function backupDepthTest() {
    // 如果没有备份过则备份
    if (!existDepthTestBackup) {
      // 备份深度检测状态
      previousDepthTest = isDepthTestAgainstTerrainEnabled(viewer)
      existDepthTestBackup = true
    }
  }

  /**
   * 更新深度检测状态
   * @param {boolean} enabled 是否开启深度检测
   */
  function updateDepthTest(enabled) {
    // 开启深度检测
    setDepthTestAgainstTerrainEnabled(viewer, enabled)
  }

  /**
   * 还原深度检测状态
   */
  function restoreDepthTest() {
    // 如果存在备份则还原
    if (existDepthTestBackup) {
      setDepthTestAgainstTerrainEnabled(viewer, previousDepthTest)
      existDepthTestBackup = false
    }
  }

  /**
   * 备份对数深度缓冲区状态
   */
  function backupLogarithmicDepthBuffer() {
    // 如果没有备份过则备份
    if (!existLogarithmicDepthBufferBackup) {
      // 备份对数深度缓冲区状态
      previousLogarithmicDepthBuffer = isLogarithmicDepthBufferEnabled(viewer)
      existLogarithmicDepthBufferBackup = true
    }
  }

  /**
   *
   * @param enabled 是否开启对数深度缓冲区
   */
  function updateLogarithmicDepthBuffer(enabled) {
    // 开启对数深度缓冲区，开启前先判断浏览器是否支持
    if (isLogarithmicDepthBufferSupported()) {
      setLogarithmicDepthBufferEnabled(viewer, enabled)
    }
  }

  function restoreLogarithmicDepthBuffer() {
    // 如果存在备份则还原
    if (existLogarithmicDepthBufferBackup) {
      setLogarithmicDepthBufferEnabled(viewer, previousLogarithmicDepthBuffer)
      existLogarithmicDepthBufferBackup = false
    }
  }

  function backupFarToNearRatio() {
    // 如果没有备份过则备份
    if (!existFarToNearRatioBackup) {
      // 备份远近比
      previousFarToNearRatio = getFarToNearRatio(viewer)
      existFarToNearRatioBackup = true
    }
  }

  function updateFarToNearRatio(ratio) {
    // 设置远近比
    setFarToNearRatio(viewer, ratio)
  }

  function restoreFarToNearRatio() {
    // 如果存在备份则还原
    if (existFarToNearRatioBackup) {
      setFarToNearRatio(viewer, previousFarToNearRatio)
      existFarToNearRatioBackup = false
    }
  }

  return {
    backupDepthTest,
    updateDepthTest,
    restoreDepthTest,
    backupLogarithmicDepthBuffer,
    updateLogarithmicDepthBuffer,
    restoreLogarithmicDepthBuffer,
    backupFarToNearRatio,
    updateFarToNearRatio,
    restoreFarToNearRatio
  }
}
