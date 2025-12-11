import type { App, Plugin } from 'vue'

import WebScene from './web-scene'
import SceneSetting from './scene/scene-setting'
import Sightline from './analysis3d/sightline'
import Viewshed from './analysis3d/viewshed'
import Shadow from './analysis3d/shadow'
import Skyline from './analysis3d/skyline'
import Profile from './analysis3d/elevation-profile'
import TerrainSlope from './terrain-analysis/terrain-slope'
import TerrainIsoline from './terrain-analysis/terrain-isoline'
import TerrainInundation from './terrain-analysis/terrain-inundation'
import TerrainEarthwork from './terrain-analysis/terrain-earthwork'
import ParticleSystem from './special-effects/particle-system'
import SceneRotate from './scene/scene-rotate'
import SceneProjector from './scene/scene-projector'
import ScenePathRoaming from './scene/scene-path-roaming'
import SceneFreeRoaming from './scene/scene-free-roaming'
import SceneViewpointManager from './scene/scene-viewpoint-manager'
import Excavation from './analysis3d/excavation'
import Flatten from './analysis3d/flatten'
import ModelHeightLimited from './model-analysis/model-height-limited'
import ModelCutting from './model-analysis/model-cutting'
import ModelSection from './model-analysis/model-section'
import ModelStretch from './layer/model-stretch'
import SceneMeasure from './scene/scene-measure'
import ModelTransform from './layer/model-transform'
import SceneCompare from './scene/scene-compare'
import ModelSetting from './layer/model-setting'
import SceneModePicker from './scene/scene-mode-picker'
import Fluid from './simulation/fluid'
import PondingSimulation from './simulation/ponding-simulation'
import FlowField from './simulation/flow-field'
import ModelExplosion from './model-analysis/model-explosion'
import CityGrow from './simulation/city-grow'
import BuildingGrow from './simulation/building-grow'
// 🛑🛑🛑 AUTO_IMPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑

const INSTALLED_KEY = Symbol('INSTALLED_KEY')

const components: Plugin[] = [
  WebScene,
  SceneSetting,
  Sightline,
  Viewshed,
  Shadow,
  Skyline,
  Profile,
  TerrainSlope,
  TerrainIsoline,
  TerrainInundation,
  TerrainEarthwork,
  ParticleSystem,
  SceneRotate,
  SceneProjector,
  ScenePathRoaming,
  SceneFreeRoaming,
  SceneViewpointManager,
  Excavation,
  Flatten,
  ModelHeightLimited,
  ModelCutting,
  ModelSection,
  ModelStretch,
  SceneMeasure,
  ModelTransform,
  SceneCompare,
  ModelSetting,
  SceneModePicker,
  Fluid,
  PondingSimulation,
  FlowField,
  ModelExplosion,
  CityGrow,
  BuildingGrow
  // 🛑🛑🛑 AUTO_COMPONENTS_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
]

const install = (app: App, options = {}) => {
  if (app[INSTALLED_KEY]) return
  app[INSTALLED_KEY] = true

  components.forEach(component => {
    app.use(component, options)
  })
}

if (typeof window !== 'undefined' && (window as any).Vue) {
  ;(window as any).MapGISUIComponents = install
}

export {
  WebScene,
  SceneSetting,
  Sightline,
  Viewshed,
  Shadow,
  Skyline,
  Profile,
  TerrainSlope,
  TerrainIsoline,
  TerrainInundation,
  TerrainEarthwork,
  ParticleSystem,
  SceneRotate,
  SceneProjector,
  ScenePathRoaming,
  SceneFreeRoaming,
  SceneViewpointManager,
  Excavation,
  Flatten,
  ModelHeightLimited,
  ModelCutting,
  ModelSection,
  ModelStretch,
  SceneMeasure,
  ModelTransform,
  SceneCompare,
  ModelSetting,
  SceneModePicker,
  Fluid,
  PondingSimulation,
  FlowField,
  ModelExplosion,
  CityGrow,
  BuildingGrow
  // 🛑🛑🛑 AUTO_EXPORT_PLACEHOLDER - DO NOT DELETE OR MODIFY 🛑🛑🛑
  // prettier-ignore
}

export default {
  install
}
