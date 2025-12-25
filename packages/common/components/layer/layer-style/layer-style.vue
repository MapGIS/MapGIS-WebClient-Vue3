<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form layout="horizontal" itemLayout="grid" size="default" :class="ns.e('form')">
      <a-form-item label="图层" v-if="showLayerSelect">
        <mapgis-layer-select
          ref="layerSelectRef"
          v-model:value="selectedLayerId"
          :layerTypes="layerTypes"
          :sublayerTypes="sublayerTypes"
          :multiple="false"
          treeDefaultExpandAll
          @change="handleLayerSelectChange"
        />
      </a-form-item>
      <a-form-item label="图层" v-else>
        <div v-if="styleLayerTitlePair" :title="styleLayerTitlePair.tip" :class="ns.e('layer-name')">
          {{ styleLayerTitlePair.title }}
        </div>
      </a-form-item>
      <a-flex align="center" wrap="wrap" :gap="6" :class="ns.e('theme-types')">
        <a-flex v-for="themeType in validThemeTypes" :key="themeType.name" :vertical="true" :class="ns.e('theme-type')">
          <img
            :src="themeType.img"
            :class="[ns.e('theme-img'), activeThemeType === themeType.type && ns.em('theme-img', 'active')]"
            :title="themeType.desc"
            @click="handleThemeClick(themeType.type, $event)"
          />
          <a-popconfirm title="确定删除该专题图吗?" ok-text="确认" cancel-text="取消" @confirm="handleDeleteTheme">
            <div
              v-show="activeThemeType === themeType.type && !isClientRendering"
              :class="[ns.em('theme-img', 'close')]"
              @click.stop=""
            >
              <mapgis-ui-iconfont type="mapgis-close" :class="[ns.em('theme-img', 'icon')]" />
            </div>
          </a-popconfirm>
          <div :class="ns.e('theme-name')" :title="themeType.name">{{ themeType.name }}</div>
        </a-flex>
      </a-flex>
      <mapgis-layer-style-simple-theme
        v-if="isSimpleTheme(activeThemeType)"
        :class="ns.e('theme')"
        :layer="styleLayer"
        :fields="fields"
        :hasFormWrapper="false"
        :renderMode="symbolRenderMode"
        @rendererChange="emit('rendererChange', $event)"
      >
      </mapgis-layer-style-simple-theme>
      <mapgis-layer-style-unique-theme
        v-if="isUniqueTheme(activeThemeType)"
        :class="ns.e('theme')"
        :layer="styleLayer"
        :fields="fields"
        :hasFormWrapper="false"
        :renderMode="symbolRenderMode"
        @rendererChange="emit('rendererChange', $event)"
      >
      </mapgis-layer-style-unique-theme>
      <mapgis-layer-style-range-theme
        v-if="isRangeTheme(activeThemeType)"
        :class="ns.e('theme')"
        :layer="styleLayer"
        :fields="fields"
        :hasFormWrapper="false"
        :renderMode="symbolRenderMode"
        @rendererChange="emit('rendererChange', $event)"
      >
      </mapgis-layer-style-range-theme>
      <mapgis-layer-style-graduated-symbol-theme
        v-if="isGraduatedSymbolTheme(activeThemeType)"
        :class="ns.e('theme')"
        :layer="styleLayer"
        :fields="fields"
        :hasFormWrapper="false"
        :renderMode="symbolRenderMode"
        @rendererChange="emit('rendererChange', $event)"
      >
      </mapgis-layer-style-graduated-symbol-theme>
    </mapgis-ui-setting-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { layerStyleProps, layerStyleEmits } from './types'
import { useLayerStyle } from './use-layer-style'

defineOptions({
  name: 'MapgisLayerStyle'
})

const props = defineProps(layerStyleProps)
const emit = defineEmits(layerStyleEmits)

const ns = useNamespace('layer-style')

const layerSelectRef = ref()

const {
  selectedLayerId,
  layerTypes,
  sublayerTypes,
  styleLayerTitlePair,
  activeThemeType,
  styleLayer,
  fields,
  symbolRenderMode,
  // 下面是计算属性
  isSimpleTheme,
  isUniqueTheme,
  isRangeTheme,
  isGraduatedSymbolTheme,
  showLayerSelect,
  validThemeTypes,
  isClientRendering,
  // 下面是方法
  handleLayerSelectChange,
  handleThemeClick,
  handleDeleteTheme
} = useLayerStyle(props, emit, layerSelectRef)
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
