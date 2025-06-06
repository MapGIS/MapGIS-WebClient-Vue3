import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import MapSetting from '../map-setting.vue'

describe('map-setting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(MapSetting)

    expect(wrapper.classes()).toContain('mapgis-map-setting')
  })
})
