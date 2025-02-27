import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ColorPicker from '../color-picker.vue'

describe('color-picker.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ColorPicker)

    expect(wrapper.classes()).toContain('mapgis-ui-color-picker')
  })
})
