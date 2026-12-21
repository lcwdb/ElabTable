// IPC 通道名称常量集合
// 集中管理所有进程间通信（IPC）的通道名，避免字符串硬编码导致的拼写错误
export const IPC = {
  // 获取应用信息的通道名
  appGetInfo: 'app:get-info'
} as const // as const 让每个属性成为只读字面量类型，便于类型推导和自动补全
