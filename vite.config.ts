import { resolve } from 'node:path';
import react from '@vitejs/plugin-react';
import { defineConfig, loadEnv } from 'vite';

const root = import.meta.dirname;
const site = process.env.SITE ?? 'member';

if (site !== 'member' && site !== 'admin') {
  throw new Error(`SITE must be "member" or "admin", not "${site}".`);
}

const required = [
  'VITE_APP_NAME',
  'VITE_USERS_COLLECTION',
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_APP_ID',
];

export default defineConfig(({ mode }) => {
  // Stop here rather than publish a site that points at the wrong data.
  const env = loadEnv(mode, root);
  const missing = required.filter((name) => !env[name]);
  if (missing.length > 0) {
    throw new Error(`Missing settings: ${missing.join(', ')}. See .env.example.`);
  }

  return {
    root: resolve(root, 'src', site),
    envDir: root,
    publicDir: resolve(root, 'public'),
    plugins: [react()],
    server: { port: site === 'admin' ? 5174 : 5173, strictPort: true },
    build: { outDir: resolve(root, 'dist'), emptyOutDir: true },
  };
});
