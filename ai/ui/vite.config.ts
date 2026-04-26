import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Docker로 띄운 nginx(80 포트)로 /api 요청을 프록시한다.
// → ai/ui 개발 서버(5173)와 같은 origin으로 처리되어 세션 쿠키 공유 가능.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': {
        target: 'http://localhost',
        changeOrigin: true,
      },
    },
  },
})
