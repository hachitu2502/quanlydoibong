import { env } from 'cloudflare:workers'
export async function POST(req: Request) {
  const type = req.headers.get('content-type') || ''
  if (
    !['image/webp', 'image/jpeg'].includes(type) ||
    !/^([a-f0-9-]{36})$/.test(req.headers.get('x-device') || '')
  )
    return new Response(null, { status: 400 })
  const data = await req.arrayBuffer()
  const bytes = new Uint8Array(data)
  const valid =
    type === 'image/jpeg'
      ? bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      : String.fromCharCode(...bytes.slice(0, 4)) === 'RIFF' &&
        String.fromCharCode(...bytes.slice(8, 12)) === 'WEBP'
  if (bytes.length > 1300000 || !valid) return new Response(null, { status: 413 })
  const key = crypto.randomUUID()
  await env.BUCKET.put(key, data, { httpMetadata: { contentType: type } })
  return Response.json({ path: '/api/image?id=' + key })
}
export async function GET(req: Request) {
  const key = new URL(req.url).searchParams.get('id') || ''
  if (!/^[\da-f-]{36}$/.test(key)) return new Response(null, { status: 400 })
  const obj = await env.BUCKET.get(key)
  return obj
    ? new Response(obj.body, {
        headers: {
          'content-type': obj.httpMetadata?.contentType || 'image/webp',
          'cache-control': 'private, max-age=86400',
          'X-Content-Type-Options': 'nosniff',
        },
      })
    : new Response(null, { status: 404 })
}
