import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import InputNumberPanel from '../input-number-panel.vue'

describe('input-number-panel.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(InputNumberPanel)

    expect(wrapper.classes()).toContain('mapgis-ui-input-number-panel')
  })
})
