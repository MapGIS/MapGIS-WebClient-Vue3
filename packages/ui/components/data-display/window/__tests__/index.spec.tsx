import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Window from '../window.vue'

describe('window.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Window)

    expect(wrapper.classes()).toContain('mapgis-ui-window')
  })
})
