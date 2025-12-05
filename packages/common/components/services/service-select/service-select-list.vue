<template>
  <div :class="[ns.b()]">
    <div :class="ns.e('search-bar')">
      <a-input
        v-model:value="searchKeyword"
        placeholder="请输入服务名"
        allow-clear
        @press-enter="handleSearch"
        @clear="handleSearchClear"
      >
        <template #addonAfter>
          <a-button type="primary" size="small" @click="handleSearch"> 搜索 </a-button>
        </template>
      </a-input>
    </div>
    <div ref="scrollContainer" :class="ns.e('content')">
      <a-spin :spinning="loading">
        <a-tree
          v-if="serviceTreeData.length > 0"
          :tree-data="filteredTreeData"
          :selected-keys="selectedKeys"
          :expanded-keys="expandedKeys"
          :auto-expand-parent="autoExpandParent"
          @select="handleTreeSelect"
          @expand="handleExpand"
          :block-node="true"
        >
          <template #title="{ title, url, isLeaf }">
            <div :class="ns.e('node')">
              <span :class="ns.em('node', 'name')" :title="title">{{ title }}</span>
              <span v-if="url && isLeaf" :class="ns.em('node', 'url')" :title="url">{{ url }}</span>
            </div>
          </template>
        </a-tree>
        <a-empty v-else description="暂无服务" />
      </a-spin>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch, nextTick } from 'vue'
import { useNamespace } from '@mapgis/webclient-vue3-ui-hooks'
import { uuid } from '@mapgis/webclient-vue3-ui-utils'
import { RootServer, TokenAttachType } from '@mapgis/webclient-common'

const props = defineProps({
  serviceRootUrl: {
    type: String,
    required: true
  },
  serviceRootToken: {
    type: String,
    default: ''
  },
  serviceProtocol: {
    type: String
  },
  originalServiceType: {
    type: String
  },
  currentServiceUrl: {
    type: String,
    default: ''
  },
  visible: {
    type: Boolean
  }
})

const emit = defineEmits(['select'])

const ns = useNamespace('service-select-list')

const searchKeyword = ref('')
const loading = ref(false)
const serviceTreeData = ref([])
const selectedKeys = ref([])
const expandedKeys = ref([])
const autoExpandParent = ref(true)
const scrollContainer = ref()
const needResetScrollPosition = ref(false)

// 过滤树形数据
const filteredTreeData = computed(() => {
  if (!searchKeyword.value.trim()) {
    return serviceTreeData.value
  }
  return filterTreeData(serviceTreeData.value, searchKeyword.value.toLowerCase())
})

// 监听 serviceRootUrl 和 serviceRootToken 变化，重新加载数据
watch(
  () => [props.serviceRootUrl, props.serviceRootToken, props.serviceProtocol],
  () => {
    fetchServices()
    // 重新加载数据后重置滚动位置
    needResetScrollPosition.value = true
  }
)

// 监听当前服务地址变化
watch(
  () => props.currentServiceUrl,
  (newUrl, oldUrl) => {
    if (serviceTreeData.value.length > 0) {
      if (newUrl && newUrl.trim()) {
        // 使用 setTimeout 确保 DOM 已更新
        setTimeout(() => {
          selectCurrentService(newUrl)
        }, 100)
      } else {
        // 如果服务地址被清空，清空选中并重置滚动位置
        selectedKeys.value = []
        needResetScrollPosition.value = true
      }
    }
  }
)

// 监听搜索关键词变化，自动展开匹配的节点
watch(searchKeyword, newVal => {
  if (newVal && newVal.trim()) {
    // 有搜索关键词时，展开过滤后的树的所有节点
    setTimeout(() => {
      const filteredData = filteredTreeData.value
      const expandableKeys = getAllExpandableKeys(filteredData)
      expandedKeys.value = expandableKeys
      autoExpandParent.value = true
    }, 50)
  } else if (serviceTreeData.value.length > 0) {
    // 清空搜索时，展开所有节点
    const allExpandableKeys = getAllExpandableKeys(serviceTreeData.value)
    expandedKeys.value = allExpandableKeys
    autoExpandParent.value = true
  }
})

// 监听 popover 打开状态，当打开时重置滚动位置
watch(
  () => props.visible,
  (isVisible, wasVisible) => {
    if (isVisible && !wasVisible) {
      if (needResetScrollPosition.value) {
        resetScrollPosition()
        needResetScrollPosition.value = false
      }
    }
  }
)

onMounted(() => {
  fetchServices()
})

// 递归过滤树形数据
const filterTreeData = (data, keyword) => {
  return data
    .map(node => {
      const match = node.title.toLowerCase().includes(keyword) || (node.url && node.url.toLowerCase().includes(keyword))

      let children = []
      if (node.children && node.children.length > 0) {
        children = filterTreeData(node.children, keyword)
      }

      // 如果节点匹配或有匹配的子节点，则保留
      if (match || children.length > 0) {
        return {
          ...node,
          children: children.length > 0 ? children : node.children
        }
      }
      return null
    })
    .filter(Boolean)
}

// 在树中查找节点并收集父节点 key
const findNodeInTree = (tree, url, parentKeys = []) => {
  for (const node of tree) {
    if (node.url === url && node.isLeaf) {
      return {
        key: node.key,
        parentKeys: parentKeys
      }
    }
    if (node.children && node.children.length > 0) {
      const found = findNodeInTree(node.children, url, [...parentKeys, node.key])
      if (found) {
        return found
      }
    }
  }
  return null
}

/**
 * @description 递归构造选择树结构
 * @param rootServices 服务返回的根节点数据
 * @param parentNames 所有父节点名，存在多级父节点，则父节点间使用斜杠分隔
 * @returns
 */
// 将扁平数据转换为树形结构
const convertToTreeData = (rootServices, parentNames) => {
  const treeData = []
  const { services, folders } = rootServices

  if (services) {
    for (let i = 0; i < services.length; i++) {
      const service = services[i]
      const treeItem = {
        key: uuid(),
        title: service.name,
        protocols: service.protocols,
        url: `${props.serviceRootUrl}/${parentNames ? `${parentNames}/` : ''}${service.name}/${props.originalServiceType}`,
        parentNames,
        isLeaf: true
      }
      treeData.push(treeItem)
    }
  }

  if (folders) {
    for (let i = 0; i < folders.length; i++) {
      const folder = folders[i]
      const { services: childServices, folders: childFolders } = folder
      if ((childServices && childServices.length > 0) || (childFolders && childFolders.length > 0)) {
        const folderItem = {
          value: folder.name,
          title: folder.name,
          key: uuid(),
          parentNames,
          children: convertToTreeData(folder, `${parentNames ? `${parentNames}/` : ''}${folder.name}`)
        }
        treeData.push(folderItem)
      }
    }
  }

  return treeData
}

// 递归收集所有非叶子节点的 key（用于自动展开）
const getAllExpandableKeys = tree => {
  const keys = []
  const traverse = nodes => {
    nodes.forEach(node => {
      if (!node.isLeaf && node.children && node.children.length > 0) {
        keys.push(node.key)
        traverse(node.children)
      }
    })
  }
  traverse(tree)
  return keys
}

const fetchServices = async () => {
  if (!props.serviceRootUrl || !props.serviceProtocol) {
    return
  }

  loading.value = true
  try {
    //初始化RootServer服务对象
    const rootServer = new RootServer({
      url: `${props.serviceRootUrl}?includeServicesInFolder=true`,
      tokenKey: 'token',
      tokenValue: props.serviceRootToken,
      tokenAttachType: TokenAttachType.header
    })

    const serviceListResult = await rootServer.queryRootServiceList({
      includeServicesInFolder: true,
      protocols: props.serviceProtocol
    })

    const tree = convertToTreeData(serviceListResult.data)

    serviceTreeData.value = tree

    // 自动展开所有节点
    const allExpandableKeys = getAllExpandableKeys(tree)
    expandedKeys.value = allExpandableKeys
    autoExpandParent.value = true

    // 如果当前服务地址存在，选中它
    if (props.currentServiceUrl) {
      selectCurrentService(props.currentServiceUrl)
    }
  } catch (error) {
    console.error('获取服务列表失败:', error)
    serviceTreeData.value = []
  } finally {
    loading.value = false
  }
}

// 选中当前服务
const selectCurrentService = url => {
  const result = findNodeInTree(serviceTreeData.value, url)
  if (result) {
    selectedKeys.value = [result.key]
    // 展开所有父节点
    expandedKeys.value = [...new Set([...expandedKeys.value, ...result.parentKeys])]
    autoExpandParent.value = true
  } else {
    // 如果找不到匹配的服务，清空选中并重置滚动位置
    selectedKeys.value = []
    needResetScrollPosition.value = true
  }
}

const handleSearch = () => {
  // 搜索逻辑在 computed 中处理
  // 如果需要服务器端搜索，可以在这里调用 API

  // 如果有搜索关键词，自动展开过滤后的树的所有节点
  if (searchKeyword.value.trim()) {
    const filteredData = filteredTreeData.value
    const expandableKeys = getAllExpandableKeys(filteredData)
    expandedKeys.value = expandableKeys
    autoExpandParent.value = true
  } else {
    // 如果没有搜索关键词，展开所有节点
    const allExpandableKeys = getAllExpandableKeys(serviceTreeData.value)
    expandedKeys.value = allExpandableKeys
    autoExpandParent.value = true
  }
}

// 处理清除搜索
const handleSearchClear = () => {
  // 清除搜索关键词后，展开所有节点
  if (serviceTreeData.value.length > 0) {
    const allExpandableKeys = getAllExpandableKeys(serviceTreeData.value)
    expandedKeys.value = allExpandableKeys
    autoExpandParent.value = true
  }
}

// 处理树节点选择
const handleTreeSelect = (selectedKeysValue, info) => {
  const { node } = info
  // 只允许选择叶子节点
  if (node.isLeaf && node.url) {
    selectedKeys.value = selectedKeysValue
    emit('select', {
      url: node.url,
      token: props.serviceRootToken
    })
  } else {
    // 如果不是叶子节点，取消选择
    message.warning('请选择具体的服务（叶子节点）')
    selectedKeys.value = []
  }
}

// 处理树节点展开
const handleExpand = expandedKeysValue => {
  expandedKeys.value = expandedKeysValue
  // 用户手动展开/收起后，关闭自动展开父节点功能
  autoExpandParent.value = false
}

// 重置滚动位置
const resetScrollPosition = () => {
  // 只有当组件可见时才重置
  if (!props.visible) {
    return
  }

  nextTick(() => {
    if (scrollContainer.value) {
      console.log(scrollContainer.value.scrollTop)
      console.log(scrollContainer.value.scrollHeight, scrollContainer.value.clientHeight)
      scrollContainer.value.scrollTop = 0
    }
    // 延迟一点再次重置，确保生效
    setTimeout(() => {
      if (scrollContainer.value) {
        scrollContainer.value.scrollTop = 0
      }
    }, 50)
  })
}
</script>

<style lang="less" scoped>
@import './style/index.less';
</style>
