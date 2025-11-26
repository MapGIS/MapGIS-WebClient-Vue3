import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import CityGrow from '../city-grow.vue'

describe('city-grow.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(CityGrow)

    expect(wrapper.classes()).toContain('mapgis-3d-city-grow')
  })
})
