import { computed, reactive, toRefs } from 'vue'
import type { SetupContext } from 'vue'
import type { ScreenShotProps, ScreenShotEmits } from './types'
import { PictureFormat } from './types'
import { useView } from '@mapgis/webclient-vue3-common-hooks'
import jsPDF from 'jspdf'

export const useScreenShot = (props: ScreenShotProps, emit: SetupContext<ScreenShotEmits>['emit']) => {
  // Here void operator is used to avoid TypeScript's unused variable warning (ts(6133)).
  // If the 'props' and 'emit' variable starts being actually used in the future, please remove them.
  void props
  void emit

  const { zondy, viewState } = useView()

  const state = reactive({
    // 图片格式
    format: props.format,
    // 下载文件名
    filename: props.filename,
    // 下载pdf的宽度
    width: props.width,
    // 下载pdf的高度度
    height: props.height
  })

  // 输出图片类型
  const pictureTypeOptions = Object.keys(PictureFormat).map(format => {
    return {
      value: PictureFormat[format],
      label: PictureFormat[format]
    }
  })

  // 是否禁用下载
  const isAllowDownload = computed(() => {
    return state.filename
  })

  // 是否显示pdf的宽高配置信息
  const showPDFConfig = computed(() => {
    return state.format === PictureFormat.PDF
  })

  /**
   * 下载
   */
  async function handlePictureDownload() {
    // 未输入图片名称不进行下载
    if (!isAllowDownload.value) {
      return
    }

    // 设置屏幕快照参数
    const { PictureFormat } = zondy.enum
    const screenshotOptions = {
      // 默认png格式的图片
      format: PictureFormat.png
    }
    // 获取截图
    const result = await viewState.view.takeScreenshot(screenshotOptions)
    // 获取图片的base64字符串
    const base64Obj = result.dataUrl
    // 发送事件
    emit('screenshot', base64Obj)
    // 获取当前下载文件的mimeType
    const mimeType = _getMimeType()
    // 处理pdf格式和其他格式图片
    if (mimeType.includes('image/')) {
      const blob = _base64ToBlob(base64Obj, mimeType)
      // 创建临时url
      const imgUrl = URL.createObjectURL(blob)
      _downloadImage(imgUrl)
      // 移除临时url
      URL.revokeObjectURL(imgUrl)
    } else if (mimeType.includes('pdf')) {
      _downloadPDF(base64Obj)
    }
  }

  /**
   * 获取当前下载图片格式的mimeType
   * @returns mimeType类型
   */
  function _getMimeType() {
    const { format } = state
    let mimeType
    switch (format) {
      case PictureFormat.PDF:
        mimeType = 'application/pdf'
        break
      case PictureFormat.TIFF:
      case PictureFormat.BMP:
      case PictureFormat.PNG:
      case PictureFormat.GIF:
        mimeType = `image/${format}`
        break
      case PictureFormat.JPG:
        mimeType = `image/jpeg`
        break
      case PictureFormat.ICO:
        mimeType = `image/x-icon`
        break
      default:
        break
    }
    return mimeType
  }

  /**
   * base64转blob对象
   * @param base64 图片的base64字符串
   * @param mimeType 文件的mimeType类型
   * @returns Blob类型的文件对象
   */
  function _base64ToBlob(base64, mimeType) {
    const arr = base64.split(',')
    const bstr = atob(arr[1])
    let n = bstr.length
    const u8arr = new Uint8Array(n)
    while (n--) {
      u8arr[n] = bstr.charCodeAt(n)
    }
    return new Blob([u8arr], { type: mimeType })
  }

  /**
   * 通过临时url地址下载图片
   * @param imgUrl 图片临时url地址
   */
  function _downloadImage(imgUrl) {
    const { filename } = state

    // 创建a标签模拟下载
    const element = document.createElement('a')
    element.setAttribute('href', imgUrl)
    element.setAttribute('download', filename)
    element.setAttribute('target', '_blank')
    const clickEvent = document.createEvent('MouseEvents')
    clickEvent.initEvent('click', true, true)
    element.dispatchEvent(clickEvent)
  }

  /**
   * 下载PDF
   * @param base64 图片的base64字符串
   */
  function _downloadPDF(base64) {
    const { filename, width, height } = state

    const imgHRatio = height / width
    //l:横向， p：纵向
    //a4纸的尺寸[595.28,841.89]，html页面生成的canvas在pdf中图片的宽高
    let pdf = new jsPDF('p', 'pt', 'a4')
    let pdfHeight = pdf.internal.pageSize.height
    let pdfWidth = pdf.internal.pageSize.width
    const pdfInnerHRatio = (pdfHeight - 20) / (pdfWidth - 20)
    if (imgHRatio <= pdfInnerHRatio) {
      // 横向
      pdf = new jsPDF('l', 'pt', 'a4')
      pdfHeight = pdf.internal.pageSize.height
      pdfWidth = pdf.internal.pageSize.width
    }
    // 四边预留10px的白边
    const pdfInnerHeight = pdfHeight - 2 * 10
    const pdfInnerWidth = pdfWidth - 2 * 10
    const pWidth = pdfInnerHeight / imgHRatio
    if (pWidth < pdfInnerWidth) {
      const xStart = (pdfWidth - pWidth) / 2
      //x位置，y位置，宽，高
      pdf.addImage(base64, 'PNG', xStart, 10, pWidth, pdfInnerHeight)
    } else {
      const pHeight = pdfInnerWidth * imgHRatio
      const yStart = (pdfHeight - pHeight) / 2
      //x位置，y位置，宽，高
      pdf.addImage(base64, 'PNG', 10, yStart, pdfInnerWidth, pHeight)
    }
    pdf.save(filename)
  }

  return { ...toRefs(state), pictureTypeOptions, isAllowDownload, showPDFConfig, handlePictureDownload }
}
