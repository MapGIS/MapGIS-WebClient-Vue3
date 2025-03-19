import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Map from '../examples/map.vue'
import basicCode from '../examples/basic.vue?raw'
import mapCode from '../examples/map.vue?raw'

const meta: Meta = {
  title: 'WebScene 场景组件',
  tags: ['autodocs'],
  argTypes: {}
}
export default meta

type Story = StoryObj<typeof meta> & { argTypes?: ArgTypes }

export const BasicStory: Story = {
  name: '基本用法',
  args: {},
  parameters: {
    docs: {
      source: {
        code: basicCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Basic },
    setup() {
      return { args }
    },
    template: `
    <Basic v-bind="args"></Basic>
    `
  })
}

export const MapStory: Story = {
  name: '传入地图对象',
  args: {},
  parameters: {
    docs: {
      source: {
        code: mapCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Map },
    setup() {
      return { args }
    },
    template: `
    <Map v-bind="args"></Map>
    `
  })
}
