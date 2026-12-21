import { randomUUID } from 'node:crypto'
import { app, ipcMain } from 'electron'
import type { ApiResult, AppInfo } from '../../shared/contracts'
import { IPC } from '../../shared/ipc-channels'

export function registerIpc(): void {
  // 启动时注册一次，每次收到请求时执行下面的回调
  ipcMain.handle(IPC.appGetInfo, (): ApiResult<AppInfo> => {
    const requestId = randomUUID()

    try {
      return {
        ok: true,
        data: {
          name: app.getName(),
          version: app.getVersion(),
          platform: process.platform,
          packaged: app.isPackaged
        },
        requestId
      }
    } catch {
      return {
        ok: false,
        error: { code: 'APP_INFO_FAILED', message: '读取应用信息失败' },
        requestId
      }
    }
  })
}