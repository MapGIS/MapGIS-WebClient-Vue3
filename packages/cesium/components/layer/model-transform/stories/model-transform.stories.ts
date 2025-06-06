import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Id from '../examples/id.vue'
import basicCode from '../examples/basic.vue?raw'
import idCode from '../examples/id.vue?raw'

const meta: Meta = {
  title: '图层/ModelTransform 模型变换',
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

export const IdStory: Story = {
  name: '传入图层ID',
  args: {},
  parameters: {
    docs: {
      source: {
        code: idCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Id },
    setup() {
      return { args }
    },
    template: `
    <Id v-bind="args"></Id>
    `
  })
}
