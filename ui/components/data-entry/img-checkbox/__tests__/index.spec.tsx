import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ImgCheckbox from '../img-checkbox.vue'

describe('img-checkbox.vue', () => {
  it('loading', () => {
    const wrapper = mount(ImgCheckbox)

    expect(wrapper.findComponent(ImgCheckbox).exists()).toBeTruthy()
  })
})
