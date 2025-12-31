import { reactive, toRefs, onMounted, onUnmounted, computed, onDeactivated } from 'vue'
import type { SetupContext } from 'vue'
import type { ParticleSystemProps, ParticleSystemEmits } from './types'
import { useScene, useMouseEvent } from '@mapgis/webclient-vue3-cesium-hooks'
import { uuid, emptyImage } from '@mapgis/webclient-vue3-ui-utils'
import { cloneDeep } from 'lodash-es'
import fireImg from './images/fire.png'
import smokeImg from './images/smoke.png'
import fountainImg from './images/fountain.png'

interface ParticleParameters {
  emitterType: string
  emissionRate: number
  imageSize: number
  particleLife: [number, number]
  speed: [number, number]
  startScale: number
  endScale: number
}

export const useParticleSystem = (props: ParticleSystemProps, emit: SetupContext<ParticleSystemEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const { zondy, Cesium, viewer } = useScene()
  const { onClick, onMouseMove, onRightClick, clearAllEvents } = useMouseEvent()

  // 状态数据
  const state = reactive({
    // 符号列表
    symbols: props.symbols,
    // 粒子列表
    particles: props.particles || [],
    // 当前模式：List、Edit、Add
    mode: '',
    // 当前激活的粒子符号的 key
    activeSymbolKey: '',
    // 当前待添加的粒子符号
    currentSymbol: null,
    // 是否开启批量操作
    batchOperation: false,
    // 当前选择的粒子
    currentSelectedParticles: [],
    // 当前粒子
    currentParticle: null,
    // 当前粒子参数
    currentParticleParameters: {} as ParticleParameters,
    // 粒子名称默认自增ID
    particleAutoIncrementId: 1,
    // 全选
    allSelect: false
  })

  // 粒子添加提示
  let tooltip = null
  // 粒子对象列表
  let particleObjects = []
  // 控制粒子跳转飞行的实体对象
  let particleFlyEntity = null
  // 分页对象
  const pagination = {
    onChange: (page: number) => {
      pagination.current = page
      _resetAllOperations()
    },
    showTotal: total => `共${total}条`,
    onShowSizeChange: (current, pageSize) => {
      pagination.current = current
      pagination.pageSize = pageSize
      _resetAllOperations()
    },
    buildOptionText: currentPageSize => {
      return `${currentPageSize.value}`
    },
    showSizeChanger: true,
    size: 'small',
    current: 1,
    pageSize: 10,
    hideOnSinglePage: false,
    showLessItems: true
  }

  // 火焰和烟雾默认发射参数
  const defaultFireSmokeParticleParameters = {
    // 发射类型，BoxEmitter：盒状放射、CircleEmitter：圆形放射、ConeEmitter：锥形放射、SphereEmitter：球形放射
    emitterType: 'CircleEmitter',
    // 发射速率
    emissionRate: 20.0,
    // 粒子图像大小
    imageSize: 5,
    // 生命周期
    particleLife: [2, 3],
    // 速度范围
    speed: [9, 9.5],
    // 初始比例
    startScale: 1,
    // 结束比例
    endScale: 4,
    // 粒子重力
    gravity: 5.0
  }

  // 喷泉默认发射参数
  const defaultFountainParticleParameters = {
    // 发射类型，BoxEmitter：盒状放射、CircleEmitter：圆形放射、ConeEmitter：锥形放射、SphereEmitter：球形放射
    emitterType: 'ConeEmitter',
    // 发射速率
    emissionRate: 15,
    // 粒子大小
    imageSize: 20,
    // 生命周期
    particleLife: [8.1, 2.1],
    // 速度范围
    speed: [0, 25],
    // 初始比例
    startScale: 0.5,
    // 结束比例
    endScale: 4,
    // 粒子重力
    gravity: -20.0
  }

  // 初始化默认的粒子符号列表
  if (!state.symbols || state.symbols.length === 0) {
    state.symbols = [
      {
        id: 'fire',
        name: '火焰',
        icon: 'mapgis-huoyan',
        image: fireImg,
        parameters: { ...defaultFireSmokeParticleParameters }
      },
      {
        id: 'smoke',
        name: '烟雾',
        icon: 'mapgis-yancong',
        image: smokeImg,
        parameters: { ...defaultFireSmokeParticleParameters }
      },
      {
        id: 'fountain',
        name: '喷泉',
        icon: 'mapgis-penquan',
        image: fountainImg,
        parameters: { ...defaultFountainParticleParameters }
      }
    ]
  }

  const symbolTabs = computed(() => {
    return state.symbols.map(symbol => {
      return {
        key: symbol.id,
        title: symbol.name,
        icon: symbol.icon,
        ...symbol
      }
    })
  })

  const parametersVisible = computed(() => {
    return state.mode === 'Edit' || state.mode === 'Add'
  })

  const isAddMode = computed(() => {
    return state.mode === 'Add'
  })

  const particleIcon = computed(() => {
    return function (particle) {
      return state.symbols.find(symbol => symbol.id === particle.parameters.symbolId)?.icon
    }
  })

  const isParticleSelected = computed(() => {
    return function (particle) {
      return state.currentSelectedParticles.find(item => item.id === particle.id) !== undefined
    }
  })

  const isSelectedParticleValid = computed(() => {
    return state.currentSelectedParticles.length > 0
  })

  onMounted(() => {
    // 根据传入的particles进行初始粒子创建
    state.particles.forEach(item => {
      const particleObject = _createParticle(
        item.parameters.position.longitude,
        item.parameters.position.latitude,
        item.parameters.position.height,
        item.image,
        item.parameters
      )

      // 添加粒子对象
      particleObjects.push({ id: item.id, particle: particleObject })
    })

    state.particleAutoIncrementId = state.particles.length + 1
  })

  onUnmounted(() => {
    clear()
  })

  onDeactivated(() => {
    clearState()
  })

  function getParticles() {
    return cloneDeep(state.particles)
  }

  function clearState() {
    // 停止添加状态
    handleReturnParticleList()
  }

  function clear() {
    clearState()

    // 真正的清除，完全的清除，包括停止添加和删除所有的粒子
    // 删除所有粒子
    particleObjects.forEach(item => {
      item.particle.remove()
    })
    // 清除粒子飞行实体对象
    _removeParticleFlyEntity()

    // 粒子列表
    state.particles = []
    // 粒子对象列表
    particleObjects = []
    // 当前选择清空
    state.currentParticle = null
    state.currentSelectedParticles = null
  }

  function handleChangeSymbol(symbol) {
    // 当前为添加模式
    state.mode = 'Add'
    state.currentParticle = null
    state.currentSymbol = symbol
    state.currentParticleParameters = symbol.parameters

    // 直接在切换的时候进行粒子的添加
    addParticle()
  }

  function handleReturnParticleList() {
    // 当前的模式为粒子列表
    state.mode = 'List'
    // 取消粒子符号的选择
    state.activeSymbolKey = ''
    // 停止添加状态
    _stopAddParticle()
  }

  function handleParticleClick(particle) {
    // 移除之前的粒子飞行实体对象
    _removeParticleFlyEntity()

    // 创建新的粒子飞行实体对象
    const position = particle.parameters.position

    particleFlyEntity = new Cesium.Entity({
      id: particle.id,
      position: Cesium.Cartesian3.fromDegrees(position.longitude, position.latitude, position.height),
      point: {
        pixelSize: 10,
        color: Cesium.Color.WHITE.withAlpha(0),
        outlineColor: Cesium.Color.WHITE.withAlpha(0),
        outlineWidth: 1
      }
    })
    viewer.entities.add(particleFlyEntity)
    viewer
      .flyTo(particleFlyEntity, {
        offset: {
          heading: Cesium.Math.toRadians(0),
          pitch: Cesium.Math.toRadians(-Cesium.Math.PI_OVER_FOUR),
          range: 0
        }
      })
      .finally(() => {
        viewer.entities.remove(particleFlyEntity)
      })
  }

  function handleParticleIconClick(particle) {
    // 更新可见性
    _updateParticleVisible(particle, !particle.visible)
  }

  function handleParticleSettingClick(particle) {
    state.mode = 'Edit'
    state.currentParticle = particle
    state.currentParticleParameters = { ...particle.parameters }
  }

  function handleParticleDeleteClick(particle) {
    _deleteParticle(particle)
  }

  function handleParticleSelectChange(particle, event) {
    const findIndex = state.currentSelectedParticles.findIndex(item => item.id === particle.id)

    if (event.target.checked) {
      // 选择，则添加到选择列表中
      if (findIndex === -1) {
        state.currentSelectedParticles.push(particle)
      }
    } else {
      // 不选择，则从选择列表中移除
      if (findIndex !== -1) {
        state.currentSelectedParticles.splice(findIndex, 1)
      }
    }
  }

  function handleBatchOperationChange() {
    _resetAllOperations()
  }

  function handleAllSelectChange(event) {
    // 防止出现删除最后一页后，页码不自动更新的情况，需要手动计算current的数据是否还有效
    // 如果当前页没有数据，则回退到前一页
    if (state.particles.length !== 0 && (pagination.current - 1) * pagination.pageSize >= state.particles.length) {
      pagination.current -= 1
    }

    if (event.target.checked) {
      // 全部选择
      state.currentSelectedParticles = []
      state.currentSelectedParticles.push(
        ...state.particles.slice(
          (pagination.current - 1) * pagination.pageSize,
          pagination.current * pagination.pageSize
        )
      )
    } else {
      // 全部取消选择
      state.currentSelectedParticles = []
    }
  }

  function handleBatchParticleSettingClick() {
    state.mode = 'Edit'
    state.currentParticle = null
    // 以第一个选中的粒子的参数作为参数
    state.currentParticleParameters = { ...state.currentSelectedParticles[0].parameters }
  }

  function handleBatchParticleDeleteClick() {
    // 遍历删除
    state.currentSelectedParticles.forEach(item => {
      _deleteParticle(item)
    })
    // 重置
    _resetAllOperations()
  }

  function handleMoreOperationClick({ key }) {
    if (key === 'visible') {
      // 选择的全部可见
      state.currentSelectedParticles.forEach(item => {
        _updateParticleVisible(item, true)
      })
    } else if (key === 'invisible') {
      // 选择的全部不可见
      state.currentSelectedParticles.forEach(item => {
        _updateParticleVisible(item, false)
      })
    }
  }

  function handleParticleParameterChange(parameter, value) {
    const needUpdatedParticles = []

    if (state.currentParticle) {
      needUpdatedParticles.push(state.currentParticle)
    } else if (state.currentSelectedParticles) {
      needUpdatedParticles.push(...state.currentSelectedParticles)
    }

    // 更新粒子参数和粒子对象属性
    needUpdatedParticles.forEach(particle => {
      particle.parameters[parameter] = value

      const findParticleObject = particleObjects.find(item => item.id === particle.id)

      if (findParticleObject && findParticleObject.particle) {
        // 更新粒子对象属性
        switch (parameter) {
          case 'emitterType':
            findParticleObject.particle.emitter = _createEmitterByType(value)
            break
          case 'imageSize':
            findParticleObject.particle.minimumImageSize = new Cesium.Cartesian2(value, value)
            findParticleObject.particle.maximumImageSize = new Cesium.Cartesian2(value, value)
            break
          case 'particleLife':
            findParticleObject.particle.minimumParticleLife = value[0]
            findParticleObject.particle.maximumParticleLife = value[1]
            break
          case 'speed':
            findParticleObject.particle.minimumSpeed = value[0]
            findParticleObject.particle.maximumSpeed = value[1]
            break
          default:
            findParticleObject.particle[parameter] = value
        }
      }
    })
  }

  function addParticle() {
    // 创建提示对象
    if (tooltip === null) {
      tooltip = new zondy.cesium.Tooltip(viewer.container, {})
    }

    // 注册系列事件
    onClick(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (cartesian) {
        // 将笛卡尔坐标转换为地理坐标
        const cartographic = viewer.scene.globe.ellipsoid.cartesianToCartographic(cartesian)
        const lng = Cesium.Math.toDegrees(cartographic.longitude)
        const lat = Cesium.Math.toDegrees(cartographic.latitude)
        const height = cartographic.height
        const particle = _createParticle(lng, lat, height, state.currentSymbol.image, state.currentSymbol.parameters)
        const id = uuid()

        // 添加粒子对象
        particleObjects.push({ id, particle })

        // 添加粒子到列表中
        const particleItem = {
          id,
          name: state.currentSymbol.title.concat(state.particleAutoIncrementId++),
          image: state.currentSymbol.image,
          visible: true,
          parameters: {
            ...state.currentSymbol.parameters,
            position: {
              longitude: lng,
              latitude: lat,
              height
            },
            symbolId: state.currentSymbol.id
          }
        }
        state.particles.push(particleItem)
      }
    })
    onMouseMove(e => {
      const cartesian = viewer.scene.pickPosition(e.position)
      if (cartesian) {
        if (tooltip) {
          tooltip.showAt(e.position, '点击左键确认位置，点击右键结束添加')
        }
      }
    })
    onRightClick(() => {
      // 停止添加状态
      handleReturnParticleList()
    })
  }

  function _stopAddParticle() {
    // 清除所有事件
    clearAllEvents()
    // 销毁提示对象
    if (tooltip) {
      tooltip.destroy()
      tooltip = null
    }
  }

  function _createParticle(lng, lat, height, image, parameters) {
    const particle = new zondy.cesium.StableParticle(viewer, image, [lng, lat, height], {
      startColor: new Cesium.Color(1, 1, 1, 1),
      endColor: new Cesium.Color(1, 1, 1, 1),
      emissionRate: parameters.emissionRate,
      imageSize: new Cesium.Cartesian2(parameters.imageSize, parameters.imageSize),
      minimumParticleLife: parameters.particleLife[0],
      maximumParticleLife: parameters.particleLife[1],
      minimumSpeed: parameters.speed[0],
      maximumSpeed: parameters.speed[1],
      startScale: parameters.startScale,
      endScale: parameters.endScale,
      emitter: _createEmitterByType(parameters.emitterType),
      gravity: parameters.gravity
    })
    particle.start()

    return particle
  }

  function _createEmitterByType(emitterType) {
    let emitter
    switch (emitterType) {
      case 'BoxEmitter':
        emitter = new Cesium.BoxEmitter(new Cesium.Cartesian3(5.0, 5.0, 5.0))
        break
      case 'CircleEmitter':
        emitter = new Cesium.CircleEmitter(5.0)
        break
      case 'ConeEmitter':
        emitter = new Cesium.ConeEmitter(Cesium.Math.toRadians(5.0))
        break
      case 'SphereEmitter':
        emitter = new Cesium.SphereEmitter(5.0)
        break
      default:
        break
    }
    return emitter
  }

  function _removeParticleFlyEntity() {
    if (particleFlyEntity) {
      viewer.entities.remove(particleFlyEntity)
      particleFlyEntity = null
    }
  }

  function _resetAllOperations() {
    state.allSelect = false
    state.currentSelectedParticles = []
  }

  function _deleteParticle(particle) {
    const index = state.particles.findIndex(item => item.id === particle.id)
    if (index !== -1) {
      state.particles.splice(index, 1)
      // 同步删除粒子对象
      if (particleObjects[index].particle) {
        particleObjects[index].particle.remove()
      }
      particleObjects.splice(index, 1)
    }
  }

  function _updateParticleVisible(particle, visible) {
    if (particle.visible == visible) {
      return
    }

    particle.visible = visible
    if (particle.visible) {
      // 可见，则添加
      const particleObject = _createParticle(
        particle.parameters.position.longitude,
        particle.parameters.position.latitude,
        particle.parameters.position.height,
        particle.image,
        particle.parameters
      )

      // 替换粒子对象
      const findParticleObject = particleObjects.find(item => item.id === particle.id)

      if (findParticleObject) {
        findParticleObject.particle = particleObject
      }
    } else {
      // 不可见，则删除
      const findParticleObject = particleObjects.find(item => item.id === particle.id)

      if (findParticleObject) {
        if (findParticleObject.particle) {
          findParticleObject.particle.remove()
        }
        findParticleObject.particle = null
      }
    }
  }

  return {
    ...toRefs(state),
    emptyImage,
    symbolTabs,
    parametersVisible,
    isAddMode,
    particleIcon,
    pagination,
    isParticleSelected,
    isSelectedParticleValid,
    getParticles,
    clearState,
    clear,
    handleChangeSymbol,
    handleReturnParticleList,
    handleParticleClick,
    handleParticleIconClick,
    handleParticleSettingClick,
    handleParticleDeleteClick,
    handleParticleSelectChange,
    handleBatchOperationChange,
    handleAllSelectChange,
    handleBatchParticleSettingClick,
    handleBatchParticleDeleteClick,
    handleMoreOperationClick,
    handleParticleParameterChange
  }
}
