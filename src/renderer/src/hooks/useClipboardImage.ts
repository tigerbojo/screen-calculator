import { useEffect } from 'react'

interface GeminiResultPayload {
  expressions?: string[]
  error?: string
}

export function useClipboardImage(
  onImageDetected: (base64: string) => void,
  onGeminiResult: (result: GeminiResultPayload) => void
): void {
  useEffect(() => {
    window.calBot.onImageDetected(onImageDetected)
    window.calBot.onGeminiResult(onGeminiResult)
  }, [])
}
