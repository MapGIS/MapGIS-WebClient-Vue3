import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SwitchPanel from '../switch-panel.vue'

describe('switch-panel.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SwitchPanel)

    expect(wrapper.classes()).toContain('mapgis-ui-switch-panel')
  })
})
