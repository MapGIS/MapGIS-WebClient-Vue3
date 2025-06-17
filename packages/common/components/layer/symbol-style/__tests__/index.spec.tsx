import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SymbolStyle from '../symbol-style.vue'

describe('symbol-style.vue', () => {
  it('should has the correct base class', () => {
    const wrapper = mount(SymbolStyle)

    expect(wrapper.classes()).toContain('mapgis-symbol-style')
  })
})
