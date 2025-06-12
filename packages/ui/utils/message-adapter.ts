import { message as antdMessage } from 'ant-design-vue'
import type { MessageAPI } from './message'

const antdMessageAdapter: MessageAPI = {
  success(
    content: string | { message: string; duration?: number; onClose?: () => void },
    duration?: number,
    onClose?: () => void
  ) {
    if (typeof content === 'string') {
      antdMessage.success(content, duration || 3, onClose)
    } else {
      antdMessage.success(content.message, content.duration ? content.duration / 1000 : 3, content.onClose)
    }
  },
  info(
    content: string | { message: string; duration?: number; onClose?: () => void },
    duration?: number,
    onClose?: () => void
  ) {
    if (typeof content === 'string') {
      antdMessage.info(content, duration || 3, onClose)
    } else {
      antdMessage.info(content.message, content.duration ? content.duration / 1000 : 3, content.onClose)
    }
  },
  warning(
    content: string | { message: string; duration?: number; onClose?: () => void },
    duration?: number,
    onClose?: () => void
  ) {
    if (typeof content === 'string') {
      antdMessage.warning(content, duration || 3, onClose)
    } else {
      antdMessage.warning(content.message, content.duration ? content.duration / 1000 : 3, content.onClose)
    }
  },
  error(
    content: string | { message: string; duration?: number; onClose?: () => void },
    duration?: number,
    onClose?: () => void
  ) {
    if (typeof content === 'string') {
      antdMessage.error(content, duration || 3, onClose)
    } else {
      antdMessage.error(content.message, content.duration ? content.duration / 1000 : 3, content.onClose)
    }
  }
}

export default antdMessageAdapter
