import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SettingForm from '../setting-form.vue'

describe('setting-form.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SettingForm)

    expect(wrapper.classes()).toContain('mapgis-ui-setting-form')
  })
})
