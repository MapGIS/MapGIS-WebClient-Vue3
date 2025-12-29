import { reactive, toRefs, watch, onMounted, onUnmounted, computed } from 'vue'
import type { SetupContext } from 'vue'
import type { ModelTransformProps, ModelTransformEmits } from './types'
import { ModelTransformType } from './types'
import { useScene } from '@mapgis/webclient-vue3-cesium-hooks'
import { getInnerLayerAsync, isSublayer } from '@mapgis/webclient-vue3-common-utils'
import { LayerType, SubLayerType } from '@mapgis/webclient-common'

export const useModelTransform = (
  props: ModelTransformProps,
  emit: SetupContext<ModelTransformEmits>['emit'],
  layerSelectRef
) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { sceneViewCesium, zondy, Cesium, viewer } = useScene()

  // 状态数据
  const state = reactive({
    selectedLayerId: '',
    showMatrixTransform: false,
    activedToolType: null,
    modelCenter: {
      longitude: 0,
      latitude: 0,
      height: 0
    },
    modelRotation: {
      X: 0,
      Y: 0,
      Z: 0
    },
    prevModelRotation: {
      X: 0,
      Y: 0,
      Z: 0
    },
    modelScale: {
      X: 1,
      Y: 1,
      Z: 1
    },
    // 模型变换矩阵字符串
    transformString: '',
    // 模型变换图层标题对
    transformLayerTitlePair: { title: '', tip: '' },
    /*
     * feat(7438):  模型变换等组件模型缓存类型要支持3D Tiles
     * 修改说明: 图层选择树支持选择M3D图层、IGS场景图层-模型缓存子图以及Cesium3DTileSet图层
     * 版权所有: 武汉中地数码科技有限公司
     * 修改人: 杨琨 2025-7-22
     */
    // 图层类型列表
    layerTypes: [LayerType.M3DModelCache, LayerType.cesium3DTilesModelCache],
    // 子图层类型列表
    sublayerTypes: [SubLayerType.IGSSceneSub, SubLayerType.IGSSceneSubM3DCache]
  })

  // 模型变换图层
  let transformLayer = props.layer
  // 模型变换Inner图层
  let transformInnerLayer
  // 模型变换对象
  let modelTransformTool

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
      transformLayer = props.layer
      _init()
    }
  )

  // 组件加载完毕事件
  onMounted(() => {
    _init()
  })

  // 组件销毁事件
  onUnmounted(() => {
    _destroy()
  })

  /**
   * 模型缓存图层选择改变
   */
  function handleLayerSelectChange() {
    transformLayer = layerSelectRef.value.getSelectLayers()[0]
    _init()
  }

  /**
   * 启用平移工具
   */
  const enableTranslateTool = () => {
    if (modelTransformTool) {
      modelTransformTool.deactivate()

      if (state.activedToolType !== ModelTransformType.translateTool) {
        modelTransformTool.activeTranslationEditor()
        state.activedToolType = ModelTransformType.translateTool
      } else {
        state.activedToolType = null
      }
    }
  }

  /**
   * 启用旋转工具
   */
  const enableRotateTool = () => {
    if (modelTransformTool) {
      modelTransformTool.deactivate()

      if (state.activedToolType !== ModelTransformType.rotateTool) {
        modelTransformTool.activeRotationEditor()
        state.activedToolType = ModelTransformType.rotateTool
      } else {
        state.activedToolType = null
      }
    }
  }

  /**
   * 启用缩放工具
   */
  const enableScaleTool = () => {
    if (modelTransformTool) {
      modelTransformTool.deactivate()

      if (state.activedToolType !== ModelTransformType.scaleTool) {
        modelTransformTool.activeScaleEditor()
        state.activedToolType = ModelTransformType.scaleTool
      } else {
        state.activedToolType = null
      }
    }
  }

  /**
   * 平移模型对象
   * @param {any} position 模型要平移到的点坐标
   */
  const translateModel = (position: any) => {
    if (modelTransformTool) {
      /*
       * fix(26998): 【cesium】-【模型变换】缩放和Z轴位置有问题
       * 修改说明: ModelTransformTool.setTranslation方法以模型自身坐标系原点为锚点来平移模型，模型变换组件中的业务则是以模型外包盒中心点为锚点来平移模型，
       * 当模型自身坐标系原点和外包盒中心点不重合时，会导致最终平移位置有偏移，因此使用ModelTransformTool.setPositionWorld方法来平移模型，该方法以模型外包盒中心点为锚点来平移模型
       * 版权所有: 武汉中地数码科技有限公司
       * 修改人: 杨琨 2025-7-11
       */
      modelTransformTool.setPositionWorld({
        position: Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, position.height),
        model: transformInnerLayer
      })
      transformLayer.extendProps.transformArray = Cesium.Matrix4.pack(transformInnerLayer.root.transform, [])

      state.transformString = transformLayer.extendProps.transformArray.toString()
    }
  }

  /**
   * 旋转模型对象
   * @param {Number} degree 旋转角度，单位度
   * @param {String} axis 旋转轴，X：X轴，Y：Y轴，Z：Z轴
   */
  const rotateModel = (degree: number, axis: string) => {
    if (modelTransformTool) {
      modelTransformTool.setRotation(degree - state.prevModelRotation[axis], axis)
      transformLayer.extendProps.transformArray = Cesium.Matrix4.pack(transformInnerLayer.root.transform, [])

      state.transformString = transformLayer.extendProps.transformArray.toString()
      state.prevModelRotation.X = state.modelRotation.X
      state.prevModelRotation.Y = state.modelRotation.Y
      state.prevModelRotation.Z = state.modelRotation.Z
    }
  }

  /**
   * 缩放模型对象
   * @param {any} modelScale 模型缩放参数
   */
  const scaleModel = (modelScale: any) => {
    if (modelTransformTool) {
      modelTransformTool.setScale(modelScale.X, modelScale.Y, modelScale.Z)
      transformLayer.extendProps.transformArray = Cesium.Matrix4.pack(transformInnerLayer.root.transform, [])

      state.transformString = transformLayer.extendProps.transformArray.toString()
    }
  }

  /**
   * 通过矩阵字符串来修改模型的矩阵参数
   * @param {String} transformString 模型矩阵字符串
   */
  const changeModelTransform = (transformString: string) => {
    if (transformLayer && transformInnerLayer) {
      const _transformArray = transformString.split(',')
      if (_transformArray.length >= 16 && transformInnerLayer) {
        const _transformArrayNumber = _transformArray.map(value => {
          return Number(value)
        })

        transformInnerLayer.root.transform = Cesium.Matrix4.fromArray(_transformArrayNumber)
        transformLayer.extendProps.transformArray = Cesium.Matrix4.pack(transformInnerLayer.root.transform, [])
      }
    }
  }

  /**
   * 还原模型默认的矩阵
   */
  const resetModelTransform = () => {
    if (transformLayer && transformLayer.extendProps && transformLayer.extendProps.originalTransformArray) {
      changeModelTransform(transformLayer.extendProps.originalTransformArray.toString())
      // 问题原因：这里只恢复了transformLayer对应的innerLayer上的矩阵，modelTransformTool里记录的还是通过各set方法设置后的矩阵，
      // 此时，modelTransformTool与innerLayer上的矩阵已经不一样了，导致还原模型后，再调用modelTransformTool的set方法，实际显示效果与设置不符
      // 但是目前还没有类似changeModelTransform的方法去设置modelTransformTool记录的矩阵
      // 修改说明：在这里直接重新初始化modelTransformTool
      // 修改人：龚跃健 2025-12-29
      _initModelTransformTool()
      state.activedToolType = null

      state.modelCenter = _getModelCenter(transformInnerLayer)
      state.modelRotation = _getModelRotation(transformInnerLayer)
      state.prevModelRotation = _getModelRotation(transformInnerLayer)
      state.modelScale = _getModelScale(transformInnerLayer)
    }
  }

  /**
   * 初始化模型变换工具
   */
  const _initModelTransformTool = () => {
    _destroyTransformTool(modelTransformTool)

    modelTransformTool = new zondy.cesium.ModelTransformTool(transformInnerLayer, () => {
      transformLayer.extendProps.transformArray = Cesium.Matrix4.pack(transformInnerLayer.root.transform, [])

      state.transformString = transformLayer.extendProps.transformArray.toString()
      state.modelCenter = _getModelCenter(transformInnerLayer)
      state.modelRotation = _getModelRotation(transformInnerLayer)
      state.prevModelRotation = _getModelRotation(transformInnerLayer)
      state.modelScale = _getModelScale(transformInnerLayer)
    })

    modelTransformTool.initModelEditor(viewer)
  }

  /**
   * 销毁模型变换工具
   * @param {Object} modelTransformTool ModelTransformTool对象
   */
  const _destroyTransformTool = modelTransformTool => {
    if (modelTransformTool) {
      modelTransformTool.destroy()
      modelTransformTool = null
    }
  }

  /**
   * 将从模型矩阵中获取的的旋转和缩放参数还原成正确的值
   * 将旋转和缩放参数设置给模型transform属性后，再反解出来会有精度缺失，例如原本设置按照x轴旋转15度，生效后从transform对象中获取到的值为14.99999999
   * @param {Number} value 要校验正确的值
   * @param {Number} [factor = 1000] 辅助校验的校验因子，根据校验数据的最小小数位置来设置该值，例如旋转参数，最小要支持到秒，一秒对应1/360，则校验因子填1000
   * @return {Number} 正确的值
   */
  const _correctNumber = (value: number, factor: number): number => {
    factor = factor || 1000

    let _value = value
    let _lessZero = false

    if (value < 0) {
      _lessZero = true
    }
    if (_lessZero) {
      _value = Math.abs(_value)
    }

    const _valueCeilEnlarge = Math.ceil(_value) * factor
    const _valueEnlarge = Math.floor(_value * factor)

    if (_valueCeilEnlarge - _valueEnlarge === 1) {
      return (_valueCeilEnlarge / factor) * (_lessZero ? -1 : 1)
    } else {
      return (_valueEnlarge / factor) * (_lessZero ? -1 : 1)
    }
  }

  /**
   * 获取模型中心点
   * @param {any} transformInnerLayer Cesium的图层对象
   * @return {any} 模型中心点
   */
  const _getModelCenter = (transformInnerLayer: any): any => {
    const _cartesian3 = Cesium.Matrix4.getTranslation(transformInnerLayer.root.transform, new Cesium.Cartesian3())
    const _cartographic = Cesium.Cartographic.fromCartesian(_cartesian3)

    return {
      longitude: Cesium.Math.toDegrees(_cartographic.longitude),
      latitude: Cesium.Math.toDegrees(_cartographic.latitude),
      height: _cartographic.height
    }
  }

  /**
   * 获取模型旋转参数
   * @param {any} transformInnerLayer Cesium的图层对象
   * @return {any} 模型旋转参数
   */
  const _getModelRotation = (transformInnerLayer: any): any => {
    const _originalTransformArray = Cesium.Matrix4.fromArray(transformLayer.extendProps.originalTransformArray)
    const _rotation = modelTransformTool.getEulerFromTransform(_originalTransformArray, transformInnerLayer)

    _rotation.X = _correctNumber(_rotation.x, 1000)
    _rotation.Y = _correctNumber(_rotation.y, 1000)
    _rotation.Z = _correctNumber(_rotation.z, 1000)

    return _rotation
  }

  /**
   * 获取模型缩放参数
   * @param {any} transformInnerLayer Cesium的图层对象
   * @return {any} 模型旋转参数
   */
  const _getModelScale = (transformInnerLayer: any): any => {
    const _scale = Cesium.Matrix4.getScale(transformInnerLayer.root.transform, new Cesium.Cartesian3())

    _scale.X = _correctNumber(_scale.x, 10)
    _scale.Y = _correctNumber(_scale.y, 10)
    _scale.Z = _correctNumber(_scale.z, 10)

    return _scale
  }

  /**
   * 根据传入的layerId、sublayerId和layer来构造组件的必要参数，组件加载完毕或者layerId等发生变化都会触发该方法
   */
  const _init = () => {
    getInnerLayerAsync({
      layerId: props.layerId,
      sublayerId: props.sublayerId,
      layer: transformLayer,
      view: sceneViewCesium,
      zondy,
      callback: result => {
        transformLayer = result.layer
        transformInnerLayer = result.innerLayer

        _initLayerTitlePair()

        // originalTransformArray记录了图层最原始的矩阵信息
        if (!transformLayer.extendProps.originalTransformArray) {
          transformLayer.extendProps.originalTransformArray = Cesium.Matrix4.pack(
            transformInnerLayer.root.transform,
            []
          )
        }
        if (
          transformLayer.extendProps &&
          transformLayer.extendProps.transformArray &&
          transformLayer.extendProps.transformArray.length >= 16
        ) {
          const _transformArray = transformLayer.extendProps.transformArray.slice(0, 16)
          state.transformString = _transformArray.toString()
          changeModelTransform(state.transformString)
        } else {
          state.transformString = Cesium.Matrix4.pack(transformInnerLayer.root.transform, []).toString()
        }

        _initModelTransformTool()

        state.modelCenter = _getModelCenter(transformInnerLayer)
        state.modelRotation = _getModelRotation(transformInnerLayer)
        state.prevModelRotation = _getModelRotation(transformInnerLayer)
        state.modelScale = _getModelScale(transformInnerLayer)
      }
    })
  }

  // 模型变换图层标题对
  function _initLayerTitlePair() {
    if (transformLayer) {
      if (isSublayer(transformLayer, zondy)) {
        state.transformLayerTitlePair = {
          title: transformLayer.title,
          tip: `${transformLayer.layer.title}/${transformLayer.title}`
        }
      } else {
        state.transformLayerTitlePair = {
          title: transformLayer.title,
          tip: transformLayer.title
        }
      }
    }
  }

  /**
   * 销毁组件方法
   */
  const _destroy = () => {
    _destroyTransformTool(modelTransformTool)
    transformInnerLayer = null
    transformLayer = null
  }

  return {
    ...toRefs(state),
    showLayerSelect,
    enableTranslateTool,
    enableRotateTool,
    enableScaleTool,
    translateModel,
    rotateModel,
    scaleModel,
    changeModelTransform,
    resetModelTransform,
    handleLayerSelectChange
  }
}
