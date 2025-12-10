import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ModelExplosion from '../model-explosion.vue'

describe('model-explosion.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ModelExplosion)

    expect(wrapper.classes()).toContain('mapgis-3d-model-explosion')
  })
})
