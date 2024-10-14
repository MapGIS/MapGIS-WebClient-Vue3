import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Lll from '../lll.vue'

describe('lll.vue', () => {
  it('render', () => {
    const wrapper = mount(Lll)

    expect(wrapper.text()).toMatch('Lll')
  })
})
