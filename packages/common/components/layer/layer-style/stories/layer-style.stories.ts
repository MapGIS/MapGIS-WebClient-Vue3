import type { Meta, StoryObj, ArgTypes } from '@storybook/vue3'
import SimpleMarkerSymol from '../examples/simple-marker-symbol.vue'
import simpleMarkerSymolCode from '../examples/simple-marker-symbol.vue?raw'
import PictureMarkerSymol from '../examples/picture-marker-symbol.vue'
import pictureMarkerSymolCode from '../examples/picture-marker-symbol.vue?raw'
import SimpleLineSymol from '../examples/simple-line-symbol.vue'
import simpleLineSymolCode from '../examples/simple-line-symbol.vue?raw'
import SimpleFillSymol from '../examples/simple-fill-symbol.vue'
import simpleFillSymolCode from '../examples/simple-fill-symbol.vue?raw'
import PictureFillSymol from '../examples/picture-fill-symbol.vue'
import pictureFillSymolCode from '../examples/picture-fill-symbol.vue?raw'
import TextSymol from '../examples/text-symbol.vue'
import textSymolCode from '../examples/text-symbol.vue?raw'
import MapGISTextSymol from '../examples/mapgis-text-symbol.vue'
import MapGISTextSymolCode from '../examples/mapgis-text-symbol.vue?raw'

const meta: Meta = {
  title: '组件/LayerStyle',
  tags: ['autodocs'],
  argTypes: {}
}
export default meta

type Story = StoryObj<typeof meta> & { argTypes?: ArgTypes }

export const SimpleMarkerSymolStory: Story = {
  name: '简单Marker符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: simpleMarkerSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { SimpleMarkerSymol },
    setup() {
      return { args }
    },
    template: `
    <SimpleMarkerSymol v-bind="args"></SimpleMarkerSymol>
    `
  })
}

export const PictureMarkerSymolStory: Story = {
  name: '图片Marker符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: pictureMarkerSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { PictureMarkerSymol },
    setup() {
      return { args }
    },
    template: `
    <PictureMarkerSymol v-bind="args"></PictureMarkerSymol>
    `
  })
}

export const SimpleLineSymolStory: Story = {
  name: '简单线符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: simpleLineSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { SimpleLineSymol },
    setup() {
      return { args }
    },
    template: `
    <SimpleLineSymol v-bind="args"></SimpleLineSymol>
    `
  })
}

export const BasicStory: Story = {
  name: '简单填充符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: simpleFillSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { SimpleFillSymol },
    setup() {
      return { args }
    },
    template: `
    <SimpleFillSymol v-bind="args"></SimpleFillSymol>
    `
  })
}

export const PictureFillSymolStory: Story = {
  name: '图片填充符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: pictureFillSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { PictureFillSymol },
    setup() {
      return { args }
    },
    template: `
    <PictureFillSymol v-bind="args"></PictureFillSymol>
    `
  })
}

export const TextSymolStory: Story = {
  name: '文本符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: textSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { TextSymol },
    setup() {
      return { args }
    },
    template: `
    <TextSymol v-bind="args"></TextSymol>
    `
  })
}

export const MapGISTextSymolStory: Story = {
  name: 'MapGIS文本符号',
  args: {},
  parameters: {
    docs: {
      source: {
        code: MapGISTextSymolCode,
        language: 'js'
      }
    }
  },
  render: args => ({
    components: { MapGISTextSymol },
    setup() {
      return { args }
    },
    template: `
    <MapGISTextSymol v-bind="args"></MapGISTextSymol>
    `
  })
}
