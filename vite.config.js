import { existsSync } from 'node:fs'
import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// In development, serves the Vercel functions in api/ at /api/..., with the variables from .env.local.
// In production Vercel runs them itself.
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''))
    server.middlewares.use('/api', async (req, res) => {
      const path = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '')
      // like vercel.json: an address without a function goes to api/404.js
      const known = /^[\w/-]+$/.test(path) && !path.includes('_lib') && existsSync(`api${path}.js`)
      const route = await server.ssrLoadModule(known ? `/api${path}.js` : '/api/404.js')
      const handler = route[req.method]
      const chunks = []
      for await (const chunk of req) chunks.push(chunk)
      const request = new Request(new URL(req.url, `http://${req.headers.host}`), {
        method: req.method,
        headers: req.headers,
        body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks)
      })
      const response = await handler(request)
      res.statusCode = response.status
      response.headers.forEach((value, key) => res.setHeader(key, value))
      res.end(Buffer.from(await response.arrayBuffer()))
    })
  }
})

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), localApi()],
})
