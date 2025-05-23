import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Park from '../examples/park.vue'
import Fly from '../examples/fly.vue'
import basicCode from '../examples/basic.vue?raw'
import parkCode from '../examples/park.vue?raw'
import flyCode from '../examples/fly.vue?raw'

const meta: Meta = {
  title: '场景/ScenePathRoaming 路线漫游',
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
  name: '园区',
  args: {},
  parameters: {
    docs: {
      source: {
        code: parkCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Park },
    setup() {
      return { args }
    },
    template: `
    <Park v-bind="args"></Park>
    `
  })
}

export const FlyStory: Story = {
  name: '飞行',
  args: {},
  parameters: {
    docs: {
      source: {
        code: flyCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Fly },
    setup() {
      return { args }
    },
    template: `
    <Fly v-bind="args"></Fly>
    `
  })
}
