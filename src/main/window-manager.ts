import { BrowserWindow, screen, ipcMain } from 'electron'
import { join } from 'path'
import { is } from '@electron-toolkit/utils'

const WINDOW_WIDTH = 380
const WINDOW_DEFAULT_HEIGHT = 200

export class WindowManager {
  private win: BrowserWindow | null = null

  createWindow(): BrowserWindow {
    const display = screen.getPrimaryDisplay()
    const { width: screenW, height: screenH } = display.workAreaSize

    this.win = new BrowserWindow({
      width: WINDOW_WIDTH,
      height: WINDOW_DEFAULT_HEIGHT,
      x: screenW - WINDOW_WIDTH,
      y: Math.round((screenH - WINDOW_DEFAULT_HEIGHT) / 2),
      frame: false,
      transparent: true,
      alwaysOnTop: true,
      skipTaskbar: true,
      resizable: false,
      focusable: true,
      show: false,
      webPreferences: {
        preload: join(__dirname, '../preload/index.js'),
        sandbox: false
      }
    })

    this.win.setAlwaysOnTop(true, 'screen-saver')

    if (is.dev && process.env['ELECTRON_RENDERER_URL']) {
      this.win.loadURL(process.env['ELECTRON_RENDERER_URL'])
    } else {
      this.win.loadFile(join(__dirname, '../renderer/index.html'))
    }

    this.setupIPC()
    return this.win
  }

  private setupIPC(): void {
    ipcMain.on('window:hide', () => {
      this.win?.hide()
    })

    ipcMain.on('window:resize', (_event, height: number) => {
      if (!this.win) return
      const display = screen.getPrimaryDisplay()
      const { width: screenW, height: screenH } = display.workAreaSize
      const clampedHeight = Math.min(Math.max(height, 100), screenH - 40)
      this.win.setBounds({
        x: screenW - WINDOW_WIDTH,
        y: Math.round((screenH - clampedHeight) / 2),
        width: WINDOW_WIDTH,
        height: clampedHeight
      })
    })

    ipcMain.on('copy:result', (_event, text: string) => {
      const { clipboard } = require('electron')
      clipboard.writeText(text)
    })
  }

  show(): void {
    if (this.win && !this.win.isDestroyed()) {
      this.win.showInactive()
    }
  }

  hide(): void {
    if (this.win && !this.win.isDestroyed()) {
      this.win.hide()
    }
  }

  send(channel: string, ...args: unknown[]): void {
    if (this.win && !this.win.isDestroyed()) {
      this.win.webContents.send(channel, ...args)
    }
  }

  getWindow(): BrowserWindow | null {
    return this.win
  }
}
