import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import LabelStyle from '../label-style.vue'

describe('label-style.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(LabelStyle)

    expect(wrapper.classes()).toContain('mapgis-label-style')
  })
})
