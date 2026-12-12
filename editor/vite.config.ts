import { defineConfig } from 'vite'

export default defineConfig({
  base: '/editor/',
  server: { fs: { allow: ['.', '../assets'] } },
})
