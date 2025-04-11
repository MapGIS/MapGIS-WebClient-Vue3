import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Flatten from '../flatten.vue'

describe('flatten.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Flatten)

    expect(wrapper.classes()).toContain('mapgis-3d-flatten')
  })
})
