import { ref, watch } from 'vue'
import type { SetupContext } from 'vue'
import type { MaskProps, MaskEmits } from './types'

export const useMask = (props: MaskProps, emit: SetupContext<MaskEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'emit' variable starts being actually used in the future, please remove them.
  void emit

  const maskHtml = ref(`<div class="mapgis-ui-mask">
                  <div class="mapgis-ui-mask__loading-mask"></div>
                  <div class="mapgis-ui-mask__loading">
                    <div class="mapgis-ui-mask__loading--indicator">
                      <div class="mapgis-ui-mask__content">${props.text}</mapgis-ui-button>
                    </div>
                  </div>
                </div>`)

  watch(
    () => props.loading,
    () => {
      if (props.loading) {
        addMask()
      } else {
        removeMask()
      }
    }
  )

  watch(
    () => props.text,
    nV => {
      if (!props.loading) {
        return
      }
      document.querySelector('.mapgis-ui-mask__content').innerHTML = nV
    }
  )

  function addMask() {
    // 添加遮罩层
    removeMask()

    // 阻止浏览器默认的右键菜单行为
    document.oncontextmenu = function () {
      return false
    }

    const parentDivClass = props.parentDivClass
    const parentDivElement = props.parentDivElement
    let parent: HTMLElement | HTMLCollectionOf<Element> | Element

    if (parentDivElement) {
      parent = parentDivElement
    } else {
      parent = document.getElementsByClassName(parentDivClass)
      if (parent.length === 0) {
        parent = document.body
      } else {
        parent = parent[0]
      }
    }

    const mask = document.createElement('div')
    mask.innerHTML = maskHtml.value
    parent.appendChild(mask)
  }

  function removeMask() {
    // 移除遮罩层
    const mpMask = document.getElementsByClassName('mapgis-ui-mask')
    if (mpMask && mpMask.length > 0) {
      const parent = mpMask[0].parentElement.parentElement
      parent.removeChild(mpMask[0].parentElement)
    }
  }

  function updateMaskText(text) {
    document.querySelector('.mapgis-ui-mask__content').innerHTML = text
  }

  return { addMask, removeMask, updateMaskText }
}
