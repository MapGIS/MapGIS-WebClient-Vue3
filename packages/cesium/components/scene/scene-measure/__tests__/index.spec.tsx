import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SceneMeasure from '../scene-measure.vue'

describe('scene-measure.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SceneMeasure)

    expect(wrapper.classes()).toContain('mapgis-3d-scene-measure')
  })
})
