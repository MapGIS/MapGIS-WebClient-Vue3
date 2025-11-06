<template>
  <div :class="[ns.b()]">
    <a-table
      class="data-table"
      size="small"
      :columns="columns"
      :data-source="dataList"
      :pagination="pagination"
      :row-selection="rowSelection"
      :rowKey="record => record.id"
      :locale="tableLocale"
      @change="onTableChange"
    >
      <!-- 名称列头部 -->
      <template #headerCell="{ column }">
        <template v-if="column.dataIndex === 'title'">
          <span>{{ column.title }}</span>
        </template>
      </template>

      <!-- 表格内容渲染 -->
      <template #bodyCell="{ column, text, record, index }">
        <!-- 名称列渲染 -->
        <template v-if="column.dataIndex === 'title'">
          <span v-if="searchText && searchedColumn === column.dataIndex" :title="text">
            <template
              v-for="(fragment, i) in text.toString().split(new RegExp(`(?<=${searchText})|(?=${searchText})`, 'i'))"
            >
              <mark v-if="fragment.toLowerCase() === searchText.toLowerCase()" :key="i" class="highlight">{{
                fragment
              }}</mark>
              <template v-else>{{ fragment }}</template>
            </template>
          </span>

          <!-- 编辑时 -->
          <a-input
            v-if="record.editable"
            size="small"
            style="margin: -5px 0"
            :value="text"
            @change="e => handleChangeData(e.target.value, record.id, column.key || column.dataIndex)"
          />
          <template v-else>
            <span :title="text">{{ text }}</span>
          </template>
        </template>

        <!-- 类型列渲染 -->
        <template v-else-if="column.dataIndex === 'type'">
          <span :title="typeDescription(text)">{{ typeDescription(text) }}</span>
        </template>

        <!-- 操作列渲染 -->
        <template v-else-if="column.dataIndex === 'operation'">
          <div class="editable-row-operations">
            <span v-if="record.editable">
              <a-button type="text" size="small" @click="() => handleSaveData(record.id)" title="保存">
                <template #icon>
                  <mapgis-ui-iconfont type="mapgis-check"></mapgis-ui-iconfont>
                </template>
              </a-button>
              <a-button type="text" size="small" @click="() => handleCancelEdit(record.id)" title="取消">
                <template #icon>
                  <mapgis-ui-iconfont type="mapgis-close"></mapgis-ui-iconfont>
                </template>
              </a-button>
            </span>
            <span v-else>
              <a-button
                type="text"
                size="small"
                :disabled="editingKey !== ''"
                @click="() => handleEditData(record.id)"
                title="编辑"
              >
                <template #icon>
                  <mapgis-ui-iconfont type="mapgis-edit"></mapgis-ui-iconfont>
                </template>
              </a-button>
            </span>
          </div>
        </template>
      </template>

      <!-- 自定义过滤下拉框 -->
      <template #customFilterDropdown="{ setSelectedKeys, selectedKeys, confirm, clearFilters, column }">
        <div class="custom-filter-dropdown">
          <a-input
            :placeholder="`请输入${column.title}`"
            :value="selectedKeys[0]"
            style="width: 188px; margin-bottom: 8px; display: block"
            @change="e => setSelectedKeys(e.target.value ? [e.target.value] : [])"
            @pressEnter="() => onSearch(selectedKeys, confirm, column.dataIndex)"
          />
          <a-button
            type="primary"
            size="small"
            style="width: 90px; margin-right: 8px"
            @click="() => onSearch(selectedKeys, confirm, column.dataIndex)"
          >
            <template #icon>
              <mapgis-ui-iconfont type="mapgis-search"></mapgis-ui-iconfont>
            </template>
            搜索
          </a-button>
          <a-button size="small" style="width: 90px" @click="() => onSearchReset(clearFilters)"> 重置 </a-button>
        </div>
      </template>

      <!-- 过滤图标 -->
      <template #customFilterIcon="{ filtered }">
        <mapgis-ui-iconfont type="mapgis-search" :style="{ color: filtered ? '#108ee9' : undefined }" />
      </template>

      <!-- 展开行渲染 -->
      <template #expandedRowRender="{ record }">
        <div class="data-content">
          <a-textarea
            id="url"
            class="data-url"
            :value="record.url"
            :disabled="editingKey !== record.id"
            @change="e => handleChangeData(e.target.value, record.id, 'url')"
            auto-size
          ></a-textarea>
          <mapgis-ui-toolbar class="data-content-toolbar">
            <mapgis-ui-toolbar-command-group>
              <a-popconfirm
                placement="left"
                title="确认删除?"
                cancelText="取消"
                okText="确定"
                @confirm="() => onDeleteData(record)"
              >
                <mapgis-ui-iconfont type="mapgis-delete"></mapgis-ui-iconfont>
              </a-popconfirm>
            </mapgis-ui-toolbar-command-group>
          </mapgis-ui-toolbar>
        </div>
      </template>
    </a-table>
  </div>
</template>

<script setup lang="ts">
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { addDataListProps, addDataListEmits } from './types'
import { useAddDataList } from './use-add-data-list'

defineOptions({
  name: 'MapgisAddDataList'
})

const props = defineProps(addDataListProps)
const emit = defineEmits(addDataListEmits)

const ns = useNamespace('add-data-list')

const {
  columns,
  rowSelection,
  dataList,
  pagination,
  searchText,
  searchInput,
  searchedColumn,
  selectedRowKeys,
  preSelectedRowKeys,
  editingKey,
  tableLocale,
  onTableChange,
  onSearch,
  onSearchReset,
  handleChangeData,
  onDeleteData,
  typeDescription,
  handleSaveData,
  handleCancelEdit,
  handleEditData,
  getDataList
} = useAddDataList(props, emit)

defineExpose({
  getDataList
})
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
