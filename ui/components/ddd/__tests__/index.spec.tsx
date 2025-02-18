import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import Ddd from '../ddd.vue'

describe('ddd.vue', () => {
  it('render', () => {
    const wrapper = mount(Ddd)

    expect(wrapper.text()).toMatch('Ddd')
  })
})
