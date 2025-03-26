import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Viewshed from '../viewshed.vue'

describe('viewshed.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Viewshed)

    expect(wrapper.classes()).toContain('mapgis-3d-viewshed')
  })
})
