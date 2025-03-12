import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Toolbar from '../toolbar.vue'

describe('toolbar.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Toolbar)

    expect(wrapper.classes()).toContain('mapgis-ui-toolbar')
  })
})
