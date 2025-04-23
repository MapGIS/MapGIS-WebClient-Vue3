import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import TabPanel from '../tab-panel.vue'

describe('tab-panel.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(TabPanel)

    expect(wrapper.classes()).toContain('mapgis-ui-tab-panel')
  })
})
