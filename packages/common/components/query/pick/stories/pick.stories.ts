import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Relate from '../examples/relate.vue'
import basicCode from '../examples/basic.vue?raw'
import relateCode from '../examples/relate.vue?raw'

const meta: Meta = {
  title: '查询/Pick 拾取',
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
export const RelateStory: Story = {
  name: '关联查询',
  args: {},
  parameters: {
    docs: {
      source: {
        code: relateCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Relate },
    setup() {
      return { args }
    },
    template: `
    <Relate v-bind="args"></Relate>
    `
  })
}
