import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Mask from '../mask.vue'

describe('mask.vue', () => {
  it('loading', () => {
    const wrapper = mount(Mask)

    expect(wrapper.findComponent(Mask).exists()).toBeTruthy()
  })
})
