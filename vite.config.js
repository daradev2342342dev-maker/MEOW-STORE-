import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const apiUrl = env.VITE_API_URL?.trim() || 'https://meow-store-backend-1.onrender.com/api';
  if (process.env.VERCEL === '1') {
    env.VITE_API_URL = apiUrl;
    for (const key of ['VITE_API_URL', 'VITE_SUPABASE_URL']) {
      const url = new URL(env[key]);
      if (url.protocol !== 'https:' || ['localhost', '127.0.0.1'].includes(url.hostname)) {
        throw new Error(key + ' must be a public HTTPS URL');
      }
    }
    const key = env.VITE_SUPABASE_ANON_KEY || '';
    const role = key.startsWith('sb_publishable_') ? 'anon'
      : JSON.parse(Buffer.from(key.split('.')[1] || '', 'base64url').toString() || '{}').role;
    if (role !== 'anon') throw new Error('Set VITE_SUPABASE_ANON_KEY to the public Supabase key');
  }
  return {
    plugins: [react()],
    define: { 'import.meta.env.VITE_API_URL': JSON.stringify(apiUrl) },
    server: {
      port: 5173,
      proxy: { '/api': { target: new URL(apiUrl, 'http://localhost:5050').origin, changeOrigin: true } },
    },
  };
});
