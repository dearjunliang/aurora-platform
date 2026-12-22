import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import AutoImport from 'unplugin-auto-import/vite';
import Components from 'unplugin-vue-components/vite';
import { ElementPlusResolver } from 'unplugin-vue-components/resolvers';
import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ mode }) => {
  const envDir = fileURLToPath(new URL('../../', import.meta.url));
  const env = loadEnv(mode, envDir, '');
  const apiProxy = {
    '/api/node': {
      target: env.VITE_NODE_API_PROXY_TARGET || 'http://127.0.0.1:8081',
      changeOrigin: true,
    },
    '/api': {
      target: env.VITE_API_PROXY_TARGET || 'http://127.0.0.1:8080',
      changeOrigin: true,
    },
  };
  return {
    envDir,
    base: env.VITE_CORE_PUBLIC_PATH || '/',
    plugins: [
      vue(),
      AutoImport({
        resolvers: [ElementPlusResolver({ importStyle: false })],
        dts: 'src/types/auto-imports.d.ts',
      }),
      Components({
        resolvers: [ElementPlusResolver({ importStyle: false })],
        dts: 'src/types/components.d.ts',
      }),
    ],
    resolve: {
      alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
    },
    server: {
      port: 5174,
      strictPort: true,
      cors: { origin: true },
      headers: { 'Access-Control-Allow-Origin': '*' },
      proxy: apiProxy,
    },
    preview: { port: 4174, strictPort: true, proxy: apiProxy },
    build: { target: 'es2022' },
  };
});
