import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  const rawApiBaseUrl = (env.VITE_API_BASE_URL ?? process.env.VITE_API_BASE_URL ?? '')
    .trim()
    .replace(/\/+$/, '')

  if (!rawApiBaseUrl) {
    throw new Error(
      'Falta la variable de entorno obligatoria VITE_API_BASE_URL. Configúrala en el archivo .env (por ejemplo: VITE_API_BASE_URL=http://localhost:8080/api o http://localhost:8080).'
    )
  }

  let parsedApiUrl: URL
  try {
    parsedApiUrl = new URL(rawApiBaseUrl)
  } catch {
    throw new Error(
      `La variable de entorno VITE_API_BASE_URL tiene un formato inválido ("${rawApiBaseUrl}"). Debe ser una URL completa (por ejemplo: http://localhost:8080/api o http://localhost:8080).`
    )
  }

  if (parsedApiUrl.protocol !== 'http:' && parsedApiUrl.protocol !== 'https:') {
    throw new Error(
      `La variable de entorno VITE_API_BASE_URL debe usar protocolo http o https (valor actual: "${rawApiBaseUrl}").`
    )
  }

  const proxyTarget = `${parsedApiUrl.origin}${parsedApiUrl.pathname.replace(/\/api$/i, '')}`.replace(
    /\/+$/,
    ''
  )

  const proxyConfig = {
    '/api': {
      target: proxyTarget,
      changeOrigin: true,
      secure: false,
      cookieDomainRewrite: '',
    },
    '/actuator': {
      target: proxyTarget,
      changeOrigin: true,
      secure: false,
      cookieDomainRewrite: '',
    },
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      host: 'localhost',
      port: 5173,
      proxy: proxyConfig,
    },
    preview: {
      host: 'localhost',
      port: 5173,
      proxy: proxyConfig,
    },
  }
})
