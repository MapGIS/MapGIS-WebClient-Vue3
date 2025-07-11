import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import Basic from '../examples/basic.vue'
import basicCode from '../examples/basic.vue?raw'
import Feature from '../examples/feature.vue'
import featureCode from '../examples/feature.vue?raw'
import GeoJSON from '../examples/geojson.vue'
import geojsonCode from '../examples/geojson.vue?raw'

const meta: Meta = {
  title: '图层/LabelStyle 注记样式',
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

export const FeatureStory: Story = {
  name: '要素服务',
  args: {},
  parameters: {
    docs: {
      source: {
        code: featureCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { Feature },
    setup() {
      return { args }
    },
    template: `
    <Feature v-bind="args"></Feature>
    `
  })
}

export const GeoJSONStory: Story = {
  name: 'GeoJSON',
  args: {},
  parameters: {
    docs: {
      source: {
        code: geojsonCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { GeoJSON },
    setup() {
      return { args }
    },
    template: `
    <GeoJSON v-bind="args"></GeoJSON>
    `
  })
}
