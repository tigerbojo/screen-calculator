/// <reference types="vite/client" />

interface CalBotAPI {
  onImageDetected: (callback: (base64: string) => void) => void
  onGeminiResult: (result: { expressions?: string[]; error?: string }) => void
  hideWindow: () => void
  resizeWindow: (height: number) => void
  copyResult: (text: string) => void
}

interface Window {
  calBot: CalBotAPI
}
