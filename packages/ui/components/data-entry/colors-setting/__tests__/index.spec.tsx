import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ColorsSetting from '../colors-setting.vue'

describe('colors-setting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ColorsSetting)

    expect(wrapper.classes()).toContain('mapgis-ui-colors-setting')
  })
})
