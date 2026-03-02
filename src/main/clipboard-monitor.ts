import { clipboard, NativeImage } from 'electron'

export class ClipboardMonitor {
  private intervalId: ReturnType<typeof setInterval> | null = null
  private lastFingerprint: string = ''
  private onImageDetected: ((image: NativeImage) => void) | null = null

  start(callback: (image: NativeImage) => void): void {
    this.onImageDetected = callback
    this.lastFingerprint = this.getFingerprint()
    this.intervalId = setInterval(() => this.poll(), 500)
  }

  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId)
      this.intervalId = null
    }
  }

  private poll(): void {
    const image = clipboard.readImage()
    if (image.isEmpty()) return

    const fingerprint = this.getFingerprint()
    if (fingerprint === this.lastFingerprint) return

    this.lastFingerprint = fingerprint
    this.onImageDetected?.(image)
  }

  private getFingerprint(): string {
    const image = clipboard.readImage()
    if (image.isEmpty()) return ''
    const dataUrl = image.toDataURL()
    return dataUrl.substring(0, 200)
  }
}
