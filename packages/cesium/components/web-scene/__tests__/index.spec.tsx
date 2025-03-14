import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import WebScene from '../web-scene.vue'

describe('web-scene.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(WebScene)

    expect(wrapper.classes()).toContain('mapgis-web-scene')
  })
})
