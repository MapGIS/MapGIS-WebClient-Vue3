import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import Url from '../examples/url.vue'
import Type from '../examples/type.vue'
import basicCode from '../examples/basic.vue?raw'
import urlCode from '../examples/url.vue?raw'
import typeCode from '../examples/type.vue?raw'

const meta: Meta = {
  title: '服务/ServiceSelect 服务选择',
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

export const UrlStory: Story = {
  name: '传入服务根地址',
  args: {},
  parameters: {
    docs: {
      source: {
        code: urlCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Url },
    setup() {
      return { args }
    },
    template: `
    <Url v-bind="args"></Url>
    `
  })
}

export const TypeStory: Story = {
  name: '传入服务根地址和服务类型',
  args: {},
  parameters: {
    docs: {
      source: {
        code: typeCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Type },
    setup() {
      return { args }
    },
    template: `
    <Type v-bind="args"></Type>
    `
  })
}
