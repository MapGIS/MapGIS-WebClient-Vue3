import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Shadow from '../shadow.vue'

describe('shadow.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Shadow)

    expect(wrapper.classes()).toContain('mapgis-3d-shadow')
  })
})
