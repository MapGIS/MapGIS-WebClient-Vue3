import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MapCompare from '../map-compare.vue'

describe('map-compare.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(MapCompare)

    expect(wrapper.classes()).toContain('mapgis-map-compare')
  })
})
