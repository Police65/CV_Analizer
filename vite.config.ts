import path from 'path';
import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
    plugins: [tailwindcss()],
    resolve: {
        alias: {
            '@': path.resolve(__dirname, './src'),
        },
    },
    server: {
        proxy: {
            '/api/ollama': {
                target: 'https://ollama.com',
                changeOrigin: true,
                rewrite: (path) => path.replace(/^\/api\/ollama/, ''),
            },
        },
    },
});