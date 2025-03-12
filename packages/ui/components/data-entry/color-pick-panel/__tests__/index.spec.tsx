import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ColorPickPanel from '../color-pick-panel.vue'

describe('color-pick-panel.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ColorPickPanel)

    expect(wrapper.classes()).toContain('mapgis-ui-color-pick-panel')
  })
})
