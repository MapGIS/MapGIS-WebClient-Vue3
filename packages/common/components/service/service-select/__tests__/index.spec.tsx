import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ServiceSelect from '../service-select.vue'

describe('service-select.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(ServiceSelect)

    expect(wrapper.classes()).toContain('mapgis-service-select')
  })
})
