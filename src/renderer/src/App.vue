<script setup lang="ts">
import { ref, onMounted } from 'vue'
const message = ref('页面已启动，等待接入桌面 API')
onMounted(async () => {
  try {
    const result = await window.api.app.getInfo()
    message.value = result.ok
      ? `${result.data.name} ${result.data.version}`
      : `${result.error.code}: ${result.error.message}`
  } catch {
    message.value = '桌面 API 连接失败，请检查 Preload 和主进程日志'
  }
})
</script>

<template>
  <main>
    <h1>ElabTable</h1>
    <p>{{ message }}</p>
  </main>
</template>
