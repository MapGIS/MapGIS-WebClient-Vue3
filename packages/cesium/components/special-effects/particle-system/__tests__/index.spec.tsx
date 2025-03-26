import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ParticleSystem from '../particle-system.vue'

describe('particle-system.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ParticleSystem)

    expect(wrapper.classes()).toContain('mapgis-3d-particle-system')
  })
})
