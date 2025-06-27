import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import GradientColorSelect from '../gradient-color-select.vue'

describe('gradient-color-select.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(GradientColorSelect)

    expect(wrapper.classes()).toContain('mapgis-ui-gradient-color-select')
  })
})
