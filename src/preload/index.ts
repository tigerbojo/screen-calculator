import { contextBridge, ipcRenderer } from 'electron'

export type GeminiResultPayload = {
  expressions?: string[]
  error?: string
}

const api = {
  onImageDetected: (callback: (base64: string) => void) => {
    ipcRenderer.on('clipboard:image-detected', (_event, base64: string) => callback(base64))
  },
  onGeminiResult: (callback: (result: GeminiResultPayload) => void) => {
    ipcRenderer.on('gemini:result', (_event, result: GeminiResultPayload) => callback(result))
  },
  hideWindow: () => {
    ipcRenderer.send('window:hide')
  },
  resizeWindow: (height: number) => {
    ipcRenderer.send('window:resize', height)
  },
  copyResult: (text: string) => {
    ipcRenderer.send('copy:result', text)
  }
}

contextBridge.exposeInMainWorld('calBot', api)

export type CalBotAPI = typeof api
