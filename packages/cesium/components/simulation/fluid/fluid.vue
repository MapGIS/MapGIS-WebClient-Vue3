<template>
  <div :class="[ns.b()]">
    <mapgis-ui-setting-form
      layout="horizontal"
      itemLayout="grid"
      :labelCol="{ span: 9 }"
      size="default"
      :class="ns.e('form')"
    >
      <mapgis-ui-group-tab title="流体源管理">
        <template #handle>
          <div :class="[ns.em('origin', 'icon'), ns.e('flex-row')]">
            <mapgis-ui-icon-identity
              :title="addFluidSourceTitle"
              icon="mapgis-tianjia"
              :class="[ns.em('source', 'icon')]"
              :width="16"
              :height="16"
              @click.stop="addFluid"
            >
            </mapgis-ui-icon-identity>
            <a-popover
              trigger="click"
              :overlayClassName="ns.e('popover')"
              :align="{ offset: [-170, 0] }"
              placement="left"
            >
              <template #content>
                <div v-if="fluidSourceList" :class="ns.e('source')">
                  <a-list
                    item-layout="horizontal"
                    size="small"
                    :pagination="pagination"
                    :data-source="fluidSourceList"
                    :class="[fluidSourceList.length === 0 && ns.e('empty'), ns.e('list')]"
                  >
                    <a-empty :image="emptyImage" v-if="fluidSourceList.length === 0" :class="[ns.em('empty', 'image')]">
                      <template #description>
                        <span>
                          在流体源管理中 <br />
                          点击添加图标进行添加
                        </span>
                      </template>
                    </a-empty>
                    <template #header>
                      <mapgis-ui-group-tab title="流体源列表">
                        <template #handle>
                          <a-flex align="center">
                            <a-checkbox v-model:checked="batchOperation" @change="handleBatchOperationChange">
                              批量操作
                            </a-checkbox>
                          </a-flex>
                        </template>
                      </mapgis-ui-group-tab>
                    </template>
                    <template #renderItem="{ item, index }">
                      <a-list-item key="item.id" :class="[ns.e('item')]">
                        <span :class="ns.em('item', 'name')">{{ getFluidSourceName(item, index) }}</span>
                        <a-popover
                          trigger="click"
                          :overlayClassName="ns.e('popover')"
                          :align="{ offset: [-50, 0] }"
                          placement="left"
                        >
                          <template #content>
                            <FludSourceSetting
                              v-model:radius="item.radius"
                              v-model:pointFlow="item.flow"
                              v-model:volumeFlow="item.intensity"
                              :fluidType="item.type"
                            />
                          </template>
                          <mapgis-ui-icon-identity
                            title="设置"
                            :class="[ns.e('operation'), ns.em('item', 'icon')]"
                            icon="mapgis-setting"
                            :width="16"
                            :height="16"
                            @click.stop
                          >
                          </mapgis-ui-icon-identity>
                        </a-popover>

                        <a-popconfirm
                          title="确定删除该流体源吗?"
                          ok-text="确定"
                          cancel-text="取消"
                          @confirm="handleFluidSourceDelete(item)"
                        >
                          <mapgis-ui-icon-identity
                            title="删除流体源后，只是流体总量不会增加，已经存在的流体不会消失"
                            :class="[ns.e('operation'), ns.em('item', 'icon')]"
                            icon="mapgis-delete"
                            :width="16"
                            :height="16"
                          >
                          </mapgis-ui-icon-identity>
                        </a-popconfirm>
                        <a-checkbox
                          :class="[ns.e('select'), batchOperation && ns.em('select', 'visible')]"
                          :checked="isFluidSelected(item)"
                          @change="handleFluidSourceSelectChange(item, $event)"
                        >
                        </a-checkbox>
                      </a-list-item>
                    </template>
                  </a-list>
                  <div :class="ns.e('footer')" v-show="batchOperation">
                    <a-checkbox v-model:checked="allSelect" @change="handleAllSelectChange">全选</a-checkbox>
                    <a-popconfirm
                      title="确定删除所选择的流体源吗?"
                      :disabled="!isSelectedFluidValid"
                      ok-text="确定"
                      cancel-text="取消"
                      @confirm="handleBatchFluidSourceDelete"
                    >
                      <a-tooltip placement="bottom">
                        <template #title>
                          <span>删除流体源后，只是流体总量不会增加，已经存在的流体不会消失</span>
                        </template>
                        <a-button danger :disabled="!isSelectedFluidValid">删除</a-button>
                      </a-tooltip>
                    </a-popconfirm>
                  </div>
                </div>
              </template>
              <mapgis-ui-icon-identity
                title="流体源列表"
                icon="mapgis-orderedlist"
                :class="[ns.em('source', 'icon')]"
                :width="16"
                :height="16"
              >
              </mapgis-ui-icon-identity>
            </a-popover>
          </div>
        </template>
      </mapgis-ui-group-tab>
      <a-form-item label="流体源类型">
        <a-select v-model:value="fluidType">
          <a-select-option :value="fluidTypeEnum.PointFluid">点流体源</a-select-option>
          <a-select-option :value="fluidTypeEnum.VolumeFluid">全域流体源</a-select-option>
        </a-select>
      </a-form-item>
      <FludSourceSetting
        v-model:radius="radius"
        v-model:pointFlow="pointFlow"
        v-model:volumeFlow="volumeFlow"
        :fluidType="fluidType"
      />
      <mapgis-ui-group-tab title="流体显示设置" />
      <a-form-item label="显示流体">
        <a-switch v-model:checked="showFluid" size="small" />
      </a-form-item>
      <a-form-item label="显示仿真范围">
        <a-switch v-model:checked="showExtent" size="small" />
      </a-form-item>
      <a-form-item label="流体颜色">
        <a-flex align="center">
          <a-select
            v-model:value="currentSelectedFluidColorId"
            style="width: 100%"
            placeholder="请选择流体颜色"
            :field-names="{ label: 'label', value: 'id' }"
            :options="fluidColorList"
            :show-arrow="false"
          >
            <template #option="{ label }">
              <a-flex justify="space-between">
                <span :class="[ns.em('color', 'name')]">{{ label }}</span>
              </a-flex>
            </template>
          </a-select>
          <a-flex :class="[ns.em('color', 'icon')]">
            <a-popover
              trigger="click"
              :overlayClassName="ns.e('popover')"
              :align="{ offset: [-170, 0] }"
              placement="left"
            >
              <template #content>
                <div :class="[ns.em('color', 'setting')]">
                  <div style="text-align: left; padding-bottom: 4px">流体色表</div>
                  <mapgis-ui-colors-setting
                    v-model:items="currentFluidColor"
                    configLabel="颜色"
                    valueLabel="流体深度范围"
                    :minRangeItemCount="2"
                    configColumnWidth="25%"
                  />
                </div>
              </template>
              <mapgis-ui-icon-identity
                title="设置颜色"
                icon="mapgis-shezhiditu"
                :class="[ns.e('operation'), ns.em('operation', 'setting')]"
                :width="15"
                :height="15"
                @click.stop
              >
              </mapgis-ui-icon-identity>
            </a-popover>
            <mapgis-ui-icon-identity
              title="重置颜色"
              :class="[ns.e('operation'), ns.em('operation', 'reset')]"
              icon="mapgis-redo"
              :width="15"
              :height="15"
              @click.stop="handleResetColorClick"
            >
            </mapgis-ui-icon-identity>
          </a-flex>
        </a-flex>
      </a-form-item>
      <a-form-item label="流体速度">
        <a-input-number v-model:value="speed" :min="0" :max="500" :step="10" addon-after="m³/s" />
      </a-form-item>
      <mapgis-ui-group-tab title="粒子效果">
        <template #handle>
          <div :class="[ns.e('particle'), ns.e('flex-row')]">
            <a-popover
              trigger="click"
              :overlayClassName="ns.e('popover')"
              :align="{ offset: [-170, 0] }"
              placement="left"
            >
              <template #content>
                <mapgis-ui-setting-form
                  layout="horizontal"
                  itemLayout="grid"
                  :labelCol="{ span: 9 }"
                  size="default"
                  :class="ns.e('effect-form')"
                >
                  <a-form-item label="粒子数量">
                    <mapgis-ui-input-number-panel
                      v-model:value="flowParticle.number"
                      size="medium"
                      :range="[1, 10000]"
                      :rangeShow="false"
                      :step="1"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item>
                    <template #label>
                      <span style="padding-right: 3px">消散速度</span>
                      <a-tooltip placement="topLeft">
                        <template #title>
                          <span
                            >控制流体粒子拖尾叠加的透明度，即控制每帧流体粒子轨迹消失的速度，透明度越高，消失得越快，流体粒子呈现出的轨迹越短</span
                          >
                        </template>
                        <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
                      </a-tooltip>
                    </template>
                    <mapgis-ui-input-number-panel
                      v-model:value="flowParticle.fadeOpacity"
                      size="medium"
                      :range="[0, 1]"
                      :rangeShow="false"
                      :step="0.01"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item label="粒子线宽">
                    <mapgis-ui-input-number-panel
                      v-model:value="flowParticle.lineWidth"
                      size="medium"
                      :range="[1, 10]"
                      :rangeShow="false"
                      :step="1"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item label="粒子颜色">
                    <mapgis-ui-color-picker v-model:color="flowParticle.color" disableAlpha :showColorText="false" />
                  </a-form-item>
                </mapgis-ui-setting-form>
              </template>
              <mapgis-ui-icon-identity
                title="设置"
                icon="mapgis-shezhiditu"
                :class="[ns.em('effect', 'icon')]"
                :width="16"
                :height="16"
              >
              </mapgis-ui-icon-identity>
            </a-popover>
            <a-switch v-model:checked="flowParticle.show" size="small" />
          </div>
        </template>
      </mapgis-ui-group-tab>
      <mapgis-ui-group-tab title="白浪效果">
        <template #handle>
          <div :class="[ns.e('foam'), ns.e('flex-row')]">
            <a-popover
              trigger="click"
              :overlayClassName="ns.e('popover')"
              :align="{ offset: [-170, 0] }"
              placement="left"
            >
              <template #content>
                <mapgis-ui-setting-form
                  layout="horizontal"
                  itemLayout="grid"
                  :labelCol="{ span: 9 }"
                  size="default"
                  :class="ns.e('effect-form')"
                >
                  <a-form-item label="白浪大小">
                    <mapgis-ui-input-number-panel
                      v-model:value="fluidFoam.size"
                      size="medium"
                      :range="[0, 5]"
                      :rangeShow="false"
                      :step="0.1"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item>
                    <template #label>
                      <span style="padding-right: 3px">白浪密度</span>
                      <a-tooltip placement="topLeft">
                        <template #title>
                          <span>白浪的密度，值越大则单位面积内的白浪数量越多，反之亦然</span>
                        </template>
                        <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
                      </a-tooltip>
                    </template>
                    <mapgis-ui-input-number-panel
                      v-model:value="fluidFoam.density"
                      size="medium"
                      :range="[0, 10]"
                      :rangeShow="false"
                      :step="0.1"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item>
                    <template #label>
                      <span style="padding-right: 3px">白浪强度</span>
                      <a-tooltip placement="topLeft">
                        <template #title>
                          <span>白浪的强度，值越大则白浪的覆盖面积越大，反之亦然</span>
                        </template>
                        <mapgis-ui-iconfont type="mapgis-info"></mapgis-ui-iconfont>
                      </a-tooltip>
                    </template>
                    <mapgis-ui-input-number-panel
                      v-model:value="fluidFoam.intensity"
                      size="medium"
                      :range="[0, 10]"
                      :rangeShow="false"
                      :step="0.1"
                      :slider="true"
                      :labelCol="{ span: 0 }"
                      :wrapperCol="{ span: 24 }"
                    />
                  </a-form-item>
                  <a-form-item label="白浪颜色">
                    <mapgis-ui-color-picker v-model:color="fluidFoam.color" disableAlpha :showColorText="false" />
                  </a-form-item>
                </mapgis-ui-setting-form>
              </template>
              <mapgis-ui-icon-identity
                title="设置"
                icon="mapgis-shezhiditu"
                :class="[ns.em('effect', 'icon')]"
                :width="16"
                :height="16"
              >
              </mapgis-ui-icon-identity>
            </a-popover>
            <a-switch v-model:checked="fluidFoam.show" size="small" />
          </div>
        </template>
      </mapgis-ui-group-tab>
    </mapgis-ui-setting-form>
    <mapgis-ui-setting-footer :divider="false">
      <a-tooltip placement="top">
        <template #title>
          <span
            >绘制仿真区域后，如果当前流体源类型是全域流体源，会默认添加；如果是点流体源，需要在仿真范围内点击鼠标左键自行添加</span
          >
        </template>
        <a-button type="primary" @click="analysis">分析</a-button>
      </a-tooltip>
      <a-button type="primary" @click="handleStartOrPause" :disabled="!startOrpauseEnabled">{{
        isPaused ? '开始' : '暂停'
      }}</a-button>
      <a-button @click="clearState">清除</a-button>
    </mapgis-ui-setting-footer>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { fluidProps, fluidEmits, fluidTypeEnum } from './types'
import { useFluid } from './use-fluid'
import FludSourceSetting from './fluid-source-setting.vue'

defineOptions({
  name: 'Mapgis3dFluid'
})

const props = defineProps(fluidProps)
const emit = defineEmits(fluidEmits)

const ns = useNamespace('3d-fluid')

const {
  fluidType,
  radius,
  pointFlow,
  volumeFlow,
  fluidSourceList,
  fluidColorList,
  currentSelectedFluidColorId,
  showExtent,
  showFluid,
  speed,
  flowParticle,
  fluidFoam,
  pagination,
  batchOperation,
  isFluidSelected,
  isSelectedFluidValid,
  allSelect,
  currentFluidColor,
  startOrpauseEnabled,
  addFluidSourceTitle,
  isPaused,
  emptyImage,
  analysis,
  clearState,
  addFluid,
  handleBatchOperationChange,
  handleFluidSourceDelete,
  handleFluidSourceSelectChange,
  handleAllSelectChange,
  handleBatchFluidSourceDelete,
  handleResetColorClick,
  handleStartOrPause,
  getFluidSourceName
} = useFluid(props, emit)

defineExpose({
  analysis,
  clearState
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
