import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import Basemap from '../examples/basemap.vue'
import basemapCode from '../examples/basemap.vue?raw'

const meta: Meta = {
  title: '服务/AddData 添加数据',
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

export const BasemapStory: Story = {
  name: '在线底图',
  args: {},
  parameters: {
    docs: {
      source: {
        code: basemapCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Basemap },
    setup() {
      return { args }
    },
    template: `
    <Basemap v-bind="args"></Basemap>
    `
  })
}
