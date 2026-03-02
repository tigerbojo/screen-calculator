import { app, NativeImage } from 'electron'
import { config } from 'dotenv'
import { resolve } from 'path'
import { ClipboardMonitor } from './clipboard-monitor'
import { GeminiService } from './gemini-service'
import { WindowManager } from './window-manager'

// Load .env from project root
config({ path: resolve(app.isPackaged ? process.resourcesPath : app.getAppPath(), '.env') })

const clipboardMonitor = new ClipboardMonitor()
const windowManager = new WindowManager()
let geminiService: GeminiService | null = null

function initGemini(): void {
  const apiKey = process.env.GEMINI_API_KEY
  if (apiKey && apiKey !== 'your_key_here') {
    geminiService = new GeminiService(apiKey)
    console.log('Gemini service initialized')
  } else {
    console.warn('GEMINI_API_KEY not set in .env file')
  }
}

async function handleNewImage(image: NativeImage): Promise<void> {
  const win = windowManager.getWindow()
  if (!win) return

  const base64 = image.toDataURL()

  // Show window and notify renderer
  windowManager.show()
  windowManager.send('clipboard:image-detected', base64)

  if (!geminiService) {
    windowManager.send('gemini:result', {
      error: 'Gemini API key not configured. Set GEMINI_API_KEY in .env file.'
    })
    return
  }

  try {
    const result = await geminiService.recognizeImage(base64)
    windowManager.send('gemini:result', { expressions: result.expressions })
  } catch (err) {
    const raw = err instanceof Error ? err.message : String(err)
    console.error('Gemini error:', raw)
    // Extract readable message, strip raw JSON
    let friendly = 'OCR 辨識失敗，請重試'
    if (raw.includes('API_KEY')) friendly = 'API Key 無效'
    else if (raw.includes('NOT_FOUND') || raw.includes('404')) friendly = '模型不可用，請更新'
    else if (raw.includes('RATE') || raw.includes('429')) friendly = '請求過於頻繁，稍後再試'
    else if (raw.includes('network') || raw.includes('fetch')) friendly = '網路連線失敗'
    windowManager.send('gemini:result', { error: friendly })
  }
}

app.whenReady().then(() => {
  initGemini()
  windowManager.createWindow()
  clipboardMonitor.start(handleNewImage)

  console.log('Cal_bot started - monitoring clipboard for screenshots')
})

app.on('window-all-closed', () => {
  clipboardMonitor.stop()
  app.quit()
})
