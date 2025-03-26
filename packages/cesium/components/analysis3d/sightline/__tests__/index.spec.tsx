import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Sightline from '../sightline.vue'

describe('sightline.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Sightline)

    expect(wrapper.classes()).toContain('mapgis-3d-sightline')
  })
})
