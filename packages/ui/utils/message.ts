import antdMessageAdapter from './message-adapter'

export interface MessageOptions {
  message: string
  duration?: number
  onClose?: () => void
}

export interface MessageAPI {
  success(options: MessageOptions): void
  success(content: string, duration?: number, onClose?: () => void): void
  info(options: MessageOptions): void
  info(content: string, duration?: number, onClose?: () => void): void
  warning(options: MessageOptions): void
  warning(content: string, duration?: number, onClose?: () => void): void
  error(options: MessageOptions): void
  error(content: string, duration?: number, onClose?: () => void): void
}

let currentAdapter: MessageAPI = antdMessageAdapter

export const message: MessageAPI = currentAdapter

export function setMessageAdapter(adapter: MessageAPI) {
  currentAdapter = adapter
}
