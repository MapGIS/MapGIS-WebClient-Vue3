import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ColorCheckbox from '../color-checkbox.vue'
import ColorCheckboxGroup from '../color-checkbox-group.vue'

describe('color-checkbox.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ColorCheckbox)

    expect(wrapper.classes()).toContain('mapgis-ui-color-checkbox')
  })
})

describe('color-checkbox-group.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ColorCheckboxGroup)

    expect(wrapper.classes()).toContain('mapgis-ui-color-checkbox-group')
  })
})
