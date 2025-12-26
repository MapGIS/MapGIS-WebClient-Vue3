import { useScene } from '../use-scene'
import {
  isDepthTestAgainstTerrainEnabled,
  setDepthTestAgainstTerrainEnabled,
  isLogarithmicDepthBufferEnabled,
  isLogarithmicDepthBufferSupported,
  setLogarithmicDepthBufferEnabled,
  getFarToNearRatio,
  setFarToNearRatio,
  isSoftShadowsEnabled,
  setSoftShadowsEnabled,
  isFxaaEnabled,
  setFxaaEnabled
} from '@mapgis/webclient-vue3-cesium-utils'

export const useSceneState = () => {
  const { viewer } = useScene()

  // 之前的深度检测的状态
  let previousDepthTest = false
  // 之前的远近比
  let previousFarToNearRatio = false
  // 之前的对数深度缓冲区的状态
  let previousLogarithmicDepthBuffer = false
  // 之前的软阴影状态
  let previousSoftShadows = false
  // 之前的抗锯齿状态
  let previousFxaa = false
  // 是否存在深度检测状态的备份
  let existDepthTestBackup = false
  // 是否存在远近比的备份
  let existFarToNearRatioBackup = false
  // 是否存在对数深度缓冲区状态的备份
  let existLogarithmicDepthBufferBackup = false
  // 是否存在软阴影状态备份
  let existSoftShadowsBackup = false
  // 是否存在抗锯齿状态备份
  let existFxaaBackup = false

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
    // 更新深度检测状态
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
   * 更新对数深度缓冲区状态
   * @param enabled 是否开启对数深度缓冲区
   */
  function updateLogarithmicDepthBuffer(enabled) {
    // 更新对数深度缓冲区状态，更新前先判断浏览器是否支持
    if (isLogarithmicDepthBufferSupported()) {
      setLogarithmicDepthBufferEnabled(viewer, enabled)
    }
  }

  /**
   * 还原对数深度缓冲区状态
   */
  function restoreLogarithmicDepthBuffer() {
    // 如果存在备份则还原
    if (existLogarithmicDepthBufferBackup) {
      setLogarithmicDepthBufferEnabled(viewer, previousLogarithmicDepthBuffer)
      existLogarithmicDepthBufferBackup = false
    }
  }

  /**
   * 备份远近比
   */
  function backupFarToNearRatio() {
    // 如果没有备份过则备份
    if (!existFarToNearRatioBackup) {
      // 备份远近比
      previousFarToNearRatio = getFarToNearRatio(viewer)
      existFarToNearRatioBackup = true
    }
  }

  /**
   * 更新远近比
   * @param ratio 远近比
   */
  function updateFarToNearRatio(ratio) {
    // 更新远近比
    setFarToNearRatio(viewer, ratio)
  }

  /**
   * 还原远近比
   */
  function restoreFarToNearRatio() {
    // 如果存在备份则还原
    if (existFarToNearRatioBackup) {
      setFarToNearRatio(viewer, previousFarToNearRatio)
      existFarToNearRatioBackup = false
    }
  }

  /**
   * 备份软阴影状态
   */
  function backupSoftShadows() {
    // 如果没有备份过则备份
    if (!existSoftShadowsBackup) {
      // 备份软阴影状态
      previousSoftShadows = isSoftShadowsEnabled(viewer)
      existSoftShadowsBackup = true
    }
  }

  /**
   * 更新软阴影状态
   * @param enabled 是否开启软阴影状态
   */
  function updateSoftShadows(enabled) {
    // 设置软阴影状态
    setSoftShadowsEnabled(viewer, enabled)
  }

  /**
   * 还原软阴影状态
   */
  function restoreSoftShadows() {
    // 如果存在备份则还原
    if (existSoftShadowsBackup) {
      setSoftShadowsEnabled(viewer, previousSoftShadows)
      existSoftShadowsBackup = false
    }
  }

  /**
   * 备份抗锯齿状态
   */
  function backupFxaa() {
    // 如果没有备份过则备份
    if (!existFxaaBackup) {
      // 备份抗锯齿状态
      previousFxaa = isFxaaEnabled(viewer)
      existFxaaBackup = true
    }
  }

  /**
   * 更新抗锯齿状态
   * @param enabled 是否开启抗锯齿状态
   */
  function updateFxaa(enabled) {
    // 设置抗锯齿状态
    setFxaaEnabled(viewer, enabled)
  }

  /**
   * 还原抗锯齿状态
   */
  function restoreFxaa() {
    // 如果存在备份则还原
    if (existFxaaBackup) {
      setFxaaEnabled(viewer, previousFxaa)
      existFxaaBackup = false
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
    restoreFarToNearRatio,
    backupSoftShadows,
    updateSoftShadows,
    restoreSoftShadows,
    backupFxaa,
    updateFxaa,
    restoreFxaa
  }
}
