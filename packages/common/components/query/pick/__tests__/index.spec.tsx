import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Pick from '../pick.vue'

describe('pick.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Pick)

    expect(wrapper.classes()).toContain('mapgis-pick')
  })
})
