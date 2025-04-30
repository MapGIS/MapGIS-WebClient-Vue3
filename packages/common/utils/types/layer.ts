/**
 * 图层
 */
export interface Layer {
  id: string
  url: string
  title: string
  type: string
  visible: boolean
  sublayers?: any
  activeScene?: any
  [key: string]: any
}
