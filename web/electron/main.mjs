import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { app, BrowserWindow, net, protocol, shell } from 'electron'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const DIST_DIR = path.resolve(__dirname, '..', 'dist')
const APP_SCHEME = 'app'
const APP_ORIGIN = `${APP_SCHEME}://pictalog`

// Register the custom app:// scheme so built assets (/intro/..., /assets/...) and localStorage work cleanly on disk.
protocol.registerSchemesAsPrivileged([
  {
    scheme: APP_SCHEME,
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
])

function resolveDistFile(requestUrl) {
  const { pathname } = new URL(requestUrl)
  const decoded = decodeURIComponent(pathname).replace(/^\/+/, '')
  const candidate = path.resolve(DIST_DIR, decoded || 'index.html')
  // Prevent directory traversal outside web/dist.
  if (candidate.startsWith(DIST_DIR + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
    return candidate
  }
  return path.join(DIST_DIR, 'index.html')
}

function createWindow() {
  const win = new BrowserWindow({
    width: 1280,
    height: 840,
    minWidth: 820,
    minHeight: 600,
    title: 'Pictalog',
    backgroundColor: '#a8164c',
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  win.once('ready-to-show', () => win.show())

  // Open external links (such as shared catalog links) in the system browser.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https?:\/\//i.test(url)) {
      void shell.openExternal(url)
    }
    return { action: 'deny' }
  })

  void win.loadURL(`${APP_ORIGIN}/index.html`)

  if (process.env.PICTALOG_SMOKE_TEST === '1') {
    win.webContents.once('did-finish-load', async () => {
      try {
        const title = await win.webContents.executeJavaScript('document.title')
        const hasRoot = await win.webContents.executeJavaScript('Boolean(document.getElementById("root"))')
        console.log(`ELECTRON_SMOKE_OK title=${JSON.stringify(title)} hasRoot=${hasRoot}`)
        app.exit(hasRoot ? 0 : 1)
      } catch (err) {
        console.error('ELECTRON_SMOKE_FAIL', err)
        app.exit(1)
      }
    })
  }

  return win
}

app.whenReady().then(() => {
  protocol.handle(APP_SCHEME, (request) => {
    const filePath = resolveDistFile(request.url)
    return net.fetch(pathToFileURL(filePath).toString())
  })

  createWindow()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
