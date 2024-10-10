import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Aaa from '../aaa.vue'

describe('aaa.vue', () => {
  it('render', () => {
    const wrapper = mount(Aaa)

    expect(wrapper.text()).toMatch('Aaa')
  })
})
