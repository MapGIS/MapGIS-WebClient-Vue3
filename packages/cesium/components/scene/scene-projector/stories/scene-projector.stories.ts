import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import Projected from '../examples/projected.vue'
import ProjectedCode from '../examples/projected.vue?raw'

const meta: Meta = {
  title: '场景/SceneProjector 场景投放',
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

export const ProjectedStory: Story = {
  name: '传入投放列表',
  args: {},
  parameters: {
    docs: {
      source: {
        code: ProjectedCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Projected },
    setup() {
      return { args }
    },
    template: `
    <Projected v-bind="args"></Projected>
    `
  })
}
