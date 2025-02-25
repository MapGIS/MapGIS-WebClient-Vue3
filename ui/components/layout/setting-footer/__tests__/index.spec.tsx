import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SettingFooter from '../setting-footer.vue'

describe('setting-footer.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SettingFooter)

    expect(wrapper.classes()).toContain('mapgis-ui-setting-footer')
  })
})
