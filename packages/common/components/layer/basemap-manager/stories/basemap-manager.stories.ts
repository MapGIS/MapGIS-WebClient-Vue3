import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Single from '../examples/single.vue'
import Index from '../examples/index.vue'
import basicCode from '../examples/basic.vue?raw'
import singleCode from '../examples/single.vue?raw'
import indexCode from '../examples/index.vue?raw'

const meta: Meta = {
  title: '图层/BasemapManager 底图管理',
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

export const SingleStory: Story = {
  name: '单底图模式',
  args: {},
  parameters: {
    docs: {
      source: {
        code: singleCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Single },
    setup() {
      return { args }
    },
    template: `
    <Single v-bind="args"></Single>
    `
  })
}

export const IndexStory: Story = {
  name: '索引底图',
  args: {},
  parameters: {
    docs: {
      source: {
        code: indexCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Index },
    setup() {
      return { args }
    },
    template: `
    <Index v-bind="args"></Index>
    `
  })
}
