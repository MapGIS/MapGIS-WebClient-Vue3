import { describe, it, expect } from 'vitest'

describe('web-scene.vue', () => {
  it('should has the correct base class', () => {
    const { wrapper } = globalThis.renderWrapper(null)

    expect(wrapper.classes()).toContain('mapgis-web-scene')
  })
})
