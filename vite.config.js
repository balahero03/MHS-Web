import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// In development, serves the Vercel functions in api/ at /api/..., with the variables from .env.local.
// In production Vercel runs them itself.
const localApi = () => ({
  name: 'local-api',
  configureServer(server) {
    Object.assign(process.env, loadEnv(server.config.mode, process.cwd(), ''))
    server.middlewares.use('/api', async (req, res, next) => {
      const path = new URL(req.url, 'http://localhost').pathname.replace(/\/$/, '')
      if (!/^[\w/-]+$/.test(path) || path.includes('_lib')) return next()
      let route
      try {
        route = await server.ssrLoadModule(`/api${path}.js`)
      } catch {
        return next()
      }
      const handler = route[req.method]
      if (!handler) {
        res.statusCode = 405
        return res.end()
      }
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
