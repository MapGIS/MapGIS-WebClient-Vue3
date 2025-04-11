import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ElevationProfile from '../elevation-profile.vue'

describe('elevation-profile.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ElevationProfile)

    expect(wrapper.classes()).toContain('mapgis-3d-elevation-profile')
  })
})
