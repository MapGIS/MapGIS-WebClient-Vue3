import { describe, it, expect } from 'vitest'
import SceneSetting from '../scene-setting.vue'

describe('scene-setting.vue', () => {
  it('should has the correct base class', async () => {
    const { wrapper, loadPromise } = globalThis.renderWrapper(SceneSetting)

    await loadPromise

    const sceneSettingWrapper = wrapper.findComponent(SceneSetting)
    expect(sceneSettingWrapper.classes()).toContain('mapgis-3d-scene-setting')
  })
})
