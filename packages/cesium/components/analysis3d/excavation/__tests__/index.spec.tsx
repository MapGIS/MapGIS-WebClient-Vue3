import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Excavation from '../excavation.vue'

describe('excavation.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(Excavation)

    expect(wrapper.classes()).toContain('mapgis-3d-excavation')
  })
})
