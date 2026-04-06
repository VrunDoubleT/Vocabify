import {defineConfig} from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
    plugins: [react(), tailwindcss()],
    base: './',
    build: {
        sourcemap: false, // ❌ bỏ source map để giảm dung lượng
        minify: 'esbuild', // ⚡ build nhanh hơn
        chunkSizeWarningLimit: 1000, // tùy chọn
        rollupOptions: {
            output: {
                manualChunks: {
                    react: ['react', 'react-dom']
                }
            }
        }
    }
})
