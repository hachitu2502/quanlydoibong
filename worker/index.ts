import app from 'vinext/server/fetch-handler'
import { pagesOrigin } from '../lib/web'

export default {
  async fetch(req: Request, env: Cloudflare.Env, ctx: ExecutionContext) {
    const cross = req.headers.get('Origin') === pagesOrigin && new URL(req.url).pathname.startsWith('/api/')
    const headers = {
      'Access-Control-Allow-Origin': pagesOrigin,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'content-type, x-device, x-invite, x-demo-player, cache-control, pragma',
      'Access-Control-Max-Age': '3600',
    }
    if (cross && req.method === 'OPTIONS') return new Response(null, { status: 204, headers })
    const result = await (
      app.fetch as unknown as (
        r: Request,
        environment: Cloudflare.Env,
        context: ExecutionContext,
      ) => Promise<Response>
    )(req, env, ctx)
    if (!cross) return result
    const out = new Response(result.body, result)
    for (const [key, value] of Object.entries(headers)) out.headers.set(key, value)
    out.headers.append('Vary', 'Origin')
    return out
  },
}
