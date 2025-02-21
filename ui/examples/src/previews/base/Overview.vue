<template>
  <div>
    <div style="display: flex; margin-bottom: 15px">
      <div>
        <a-switch :checked="state.mode === 'vertical'" @change="changeMode" />
        Change Mode
        <span class="ant-divider" style="margin: 0 1em" />
        <a-switch :checked="state.theme === 'dark'" @change="changeTheme" />
        Change Theme
        <br />
        <br />
        <a-menu
          v-model:openKeys="state.openKeys"
          v-model:selectedKeys="state.selectedKeys"
          style="width: 256px"
          :mode="state.mode"
          :items="items"
          :theme="state.theme"
        >
        </a-menu>
      </div>
      <div style="display: flex; flex-direction: column; flex: 1">
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Avatar 头像： </label>
          <a-avatar>
            <template #icon><UserOutlined /></template>
          </a-avatar>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> InputNumber 数字输入框： </label>
          <a-input-search placeholder="input search text" enter-button style="width: 240px" />
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> InputNumber 数字输入框： </label>
          <a-input-number v-model:value="inputValue" style="margin-left: 8px; margin-right: 3px" />台机器
          <a-button type="link">链接文字</a-button>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Switch 开关： </label>
          <a-switch v-model:checked="switchValue" />
          <a-checkbox v-model:checked="checkboxValue" style="margin-left: 25px"> Checkbox </a-checkbox>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Select 选择器： </label>
          <a-select v-model:value="selectValue" allowClear style="width: 240px">
            <a-select-option value="jack1"> Jack </a-select-option>
            <a-select-option value="lucy1"> Lucy </a-select-option>
            <a-select-option value="disabled" disabled> Disabled </a-select-option>
            <a-select-option value="Yiminghe1"> yiminghe </a-select-option>
          </a-select>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Empty 空状态： </label>
          <a-empty />
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> DatePicker 日期选择框： </label>
          <a-date-picker v-model:value="dateValue" placeholder="Select Date" />
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Radio 单选框： </label>
          <a-radio-group v-model:value="radioGroupValue">
            <a-radio-button value="a"> Hangzhou </a-radio-button>
            <a-radio-button value="b" disabled> Shanghai </a-radio-button>
            <a-radio-button value="c"> Beijing </a-radio-button>
            <a-radio-button value="d"> Chengdu </a-radio-button>
          </a-radio-group>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Transfer 穿梭框： </label>
          <div>
            <a-transfer
              v-model:target-keys="targetKeys"
              v-model:selected-keys="selectedKeys"
              :data-source="mockData"
              :titles="['Source', 'Target']"
              :render="item => item.title"
              :disabled="disabled"
              @change="handleChange"
              @selectChange="handleSelectChange"
              @scroll="handleScroll"
            />
            <a-switch
              v-model:checked="disabled"
              un-checked-children="enabled"
              checked-children="disabled"
              style="margin-top: 16px"
            />
          </div>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Tooltip 文字提示： </label>
          <a-tooltip placement="topLeft" title="Prompt Text" trigger="click">
            <a-button> Align edge / 边缘对齐 </a-button>
          </a-tooltip>
          <a-tooltip placement="topLeft" title="Prompt Text" arrow-point-at-center trigger="focus">
            <a-button style="margin-left: 10px"> Arrow points to center / 箭头指向中心 </a-button>
          </a-tooltip>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Message 全局提示： </label>
          <a-button @click="success">Success</a-button>
          <a-button style="margin-left: 10px" @click="error">Error</a-button>
          <a-button style="margin-left: 10px" @click="warning">Warning</a-button>
          <a-button style="margin-left: 10px" @click="info">Info</a-button>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> 按钮： </label>
          <a-button type="primary" style="margin-right: 8px">焦点按钮</a-button>
          <a-button style="margin-right: 8px">普通按钮</a-button>
          <a-button disabled style="margin-right: 8px">失效按钮</a-button>
          <a-button type="primary" :icon="h(SearchOutlined)">搜索</a-button>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px">
          <label style="width: 35%; text-align: right; padding-right: 8px"> Modal 对话框 </label>
          <a-button type="primary" @click="showModal"> Modal </a-button>
          <a-button style="margin-left: 10px" @click="confirm"> Confirm </a-button>
          <a-modal v-model:open="modalVisible" title="Modal" ok-text="confirm" cancel-text="cancel" @ok="hideModal">
            <p>Bla bla ...</p>
            <p>Bla bla ...</p>
            <p>Bla bla ...</p>
          </a-modal>
        </div>
        <div style="display: flex; align-items: center; margin-bottom: 15px; padding-left: 8px">
          <a-button type="primary" shape="round" style="margin-left: 35%; margin-right: 15px"> 确定 </a-button>
          <a-button type="default" shape="round"> 取消 </a-button>
        </div>
      </div>
    </div>
    <a-table :columns="columns" :data-source="data" @resizeColumn="handleResizeColumn">
      <template #headerCell="{ column }">
        <template v-if="column.key === 'name'">
          <span>
            <smile-outlined />
            Name
          </span>
        </template>
      </template>
      <template #bodyCell="{ column, record }">
        <template v-if="column.key === 'name'">
          <a>
            {{ record.name }}
          </a>
        </template>
        <template v-else-if="column.key === 'tags'">
          <span>
            <a-tag
              v-for="tag in record.tags"
              :key="tag"
              :color="tag === 'loser' ? 'volcano' : tag.length > 5 ? 'geekblue' : 'green'"
            >
              {{ tag.toUpperCase() }}
            </a-tag>
          </span>
        </template>
        <template v-else-if="column.key === 'action'">
          <span>
            <a>Invite 一 {{ record.name }}</a>
            <a-divider type="vertical" />
            <a>Delete</a>
            <a-divider type="vertical" />
            <a class="ant-dropdown-link">
              More actions
              <down-outlined />
            </a>
          </span>
        </template>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { ref, h, reactive } from 'vue'
import {
  SmileOutlined,
  DownOutlined,
  MailOutlined,
  CalendarOutlined,
  AppstoreOutlined,
  SettingOutlined,
  UserOutlined,
  SearchOutlined
} from '@ant-design/icons-vue'
import type { TableColumnsType, MenuMode, MenuTheme } from 'ant-design-vue'
import { message, ItemType, Modal } from 'ant-design-vue'
import type { Dayjs } from 'dayjs'

// Table
const data = [
  {
    key: '1',
    name: 'John Brown',
    age: 32,
    address: 'New York No. 1 Lake Park',
    tags: ['nice', 'developer']
  },
  {
    key: '2',
    name: 'Jim Green',
    age: 42,
    address: 'London No. 1 Lake Park',
    tags: ['loser']
  },
  {
    key: '3',
    name: 'Joe Black',
    age: 32,
    address: 'Sidney No. 1 Lake Park',
    tags: ['cool', 'teacher']
  }
]

const columns = ref<TableColumnsType>([
  {
    dataIndex: 'name',
    key: 'name',
    resizable: true,
    width: 150
  },
  {
    title: 'Age',
    dataIndex: 'age',
    key: 'age',
    resizable: true,
    width: 100,
    minWidth: 100,
    maxWidth: 200
  },
  {
    title: 'Address',
    dataIndex: 'address',
    key: 'address'
  },
  {
    title: 'Tags',
    key: 'tags',
    dataIndex: 'tags'
  },
  {
    title: 'Action',
    key: 'action'
  }
])

function handleResizeColumn(w, col) {
  col.width = w
}

/// Transfer
interface MockData {
  key: string
  title: string
  description: string
  disabled: boolean
}
const mockData: MockData[] = []
for (let i = 0; i < 20; i++) {
  mockData.push({
    key: i.toString(),
    title: `content${i + 1}`,
    description: `description of content${i + 1}`,
    disabled: i % 3 < 1
  })
}

const oriTargetKeys = mockData.filter(item => +item.key % 3 > 1).map(item => item.key)
const disabled = ref<boolean>(false)

const targetKeys = ref<string[]>(oriTargetKeys)

const selectedKeys = ref<string[]>(['1', '4'])

const handleChange = (nextTargetKeys: string[], direction: string, moveKeys: string[]) => {
  console.log('targetKeys: ', nextTargetKeys)
  console.log('direction: ', direction)
  console.log('moveKeys: ', moveKeys)
}

const handleSelectChange = (sourceSelectedKeys: string[], targetSelectedKeys: string[]) => {
  console.log('sourceSelectedKeys: ', sourceSelectedKeys)
  console.log('targetSelectedKeys: ', targetSelectedKeys)
}

const handleScroll = (direction: string, e: Event) => {
  console.log('direction:', direction)
  console.log('target:', e.target)
}

// Menu
const state = reactive({
  mode: 'inline' as MenuMode,
  theme: 'light' as MenuTheme,
  selectedKeys: ['1'],
  openKeys: ['sub1']
})

function getItem(label: string, key: string, icon?: any, children?: ItemType[], type?: 'group'): ItemType {
  return {
    key,
    icon,
    children,
    label,
    type
  } as ItemType
}

const items: ItemType[] = reactive([
  getItem('Navigation One', '1', h(MailOutlined)),
  getItem('Navigation Two', '2', h(CalendarOutlined)),
  getItem('Navigation Two', 'sub1', h(AppstoreOutlined), [
    getItem('Option 3', '3'),
    getItem('Option 4', '4'),
    getItem('Submenu', 'sub1-2', null, [getItem('Option 5', '5'), getItem('Option 6', '6')])
  ]),
  getItem('Navigation Three', 'sub2', h(SettingOutlined), [
    getItem('Option 7', '7'),
    getItem('Option 8', '8'),
    getItem('Option 9', '9'),
    getItem('Option 10', '10')
  ])
])

const changeMode = (checked: boolean) => {
  state.mode = checked ? 'vertical' : 'inline'
}

const changeTheme = (checked: boolean) => {
  state.theme = checked ? 'dark' : 'light'
}

// Message
function success() {
  message.success('This is a success message')
}

function error() {
  message.error('This is an error message')
}

function warning() {
  message.warning('This is a warning message')
}

function info() {
  message.info('This is a info message')
}

// InputNumber
const inputValue = ref<number>(3)
// Switch
const switchValue = ref(false)
// Check
const checkboxValue = ref(false)
// Select
const selectValue = ref('lucy')
// DatePicker
const dateValue = ref<Dayjs>()
// RadioGroupValue
const radioGroupValue = ref<string>('a')

// Modal
const modalVisible = ref<boolean>(false)
function showModal() {
  modalVisible.value = true
}

function hideModal() {
  modalVisible.value = false
}

function confirm() {
  Modal.confirm({
    title: 'Confirm',
    content: 'Bla bla ...',
    okText: 'confirm',
    cancelText: 'cancel'
  })
}
</script>

<style lang="less" scoped></style>
