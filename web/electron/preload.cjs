const { contextBridge } = require('electron')

contextBridge.exposeInMainWorld('pictalogDesktop', {
  platform: process.platform,
  isDesktop: true,
})
