import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ClassificationSetting from '../classification-setting.vue'

describe('classification-setting.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ClassificationSetting)

    expect(wrapper.classes()).toContain('mapgis-ui-classification-setting')
  })
})
