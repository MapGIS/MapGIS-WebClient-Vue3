import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import PondingSimulation from '../ponding-simulation.vue'

describe('ponding-simulation.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(PondingSimulation)

    expect(wrapper.classes()).toContain('mapgis-3d-ponding-simulation')
  })
})
