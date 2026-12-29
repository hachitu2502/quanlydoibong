import { env } from 'cloudflare:workers'
import { view, seed, createClub, execute, identity, demoKey, forViewer } from '../../../lib/service'
import { feeId } from '../../../lib/club'
import type { Club } from '../../../lib/club'
type Row = { id: string; revision: number; state: string }
const json = (data: unknown, status = 200) =>
  Response.json(data, { status, headers: { 'cache-control': 'no-store' } })
async function handle(req: Request) {
  const dev = req.headers.get('x-device') || ''
  if (!/^[a-f0-9-]{36}$/.test(dev)) return json({ error: 'Chưa xác định được thiết bị.' }, 400)
  const search = new URL(req.url).searchParams
  const invite = req.headers.get('x-invite') || ''
  const ownKey = await demoKey(dev)
  const target = search.get('team') || ''
  function sample() {
    const t = seed()
    t.id = ownKey
    t.private = true
    delete t.ownDemo
    return t
  }
  let test = req.headers.get('x-demo-player') || 'p0'
  const db = env.DB
  try {
    let selected = ''
    if (req.method === 'POST') {
      if (req.headers.get('content-type') !== 'application/json') return json({ error: 'Sai định dạng.' }, 400)
      const b = (await req.json()) as Record<string, any>
      if (b.action === 'create') {
        const club = createClub(b, dev)
        await db.prepare('INSERT INTO clubs (id,state) VALUES (?,?)').bind(club.id, JSON.stringify(club)).run()
        selected = club.id
      } else {
        // Independent replies may arrive together when a link is shared.
        // Re-evaluate a reply against the latest membership, status and lineup on every retry.
        if (!b.id || b.id === 'banmai') return json({ error: 'Đường dẫn cũ. Hãy xin mã QR mới.' }, 404)
        const retries = ['reply', 'join'].includes(b.action) ? 4 : 0
        for (let attempt = 0; attempt <= retries; attempt++) {
          const row = await db.prepare('SELECT * FROM clubs WHERE id=?').bind(b.id).first<Row>()
          if (!row) return json({ error: 'Không tìm thấy đội.' }, 404)
          const state = forViewer(JSON.parse(row.state) as Club, ownKey)
          if (!retries && b.rev !== row.revision)
            return json({ error: 'Đội có thay đổi mới. Vui lòng thử lại.' }, 409)
          if (b.action === 'reset' && row.id === ownKey && identity(state, dev, test)?.role === 1) {
            Object.assign(state, sample())
          } else execute(state, dev, test, b)
          if (b.action === 'newFee') selected = feeId(state.fees[0])
          if (b.action === 'newMatch') selected = state.matches[0].id
          if (row.id === ownKey && b.action === 'join') test = 'own'
          delete state.ownDemo
          const r = await db
            .prepare('UPDATE clubs SET state=?, revision=revision+1 WHERE id=? AND revision=?')
            .bind(JSON.stringify(state), row.id, row.revision)
            .run()
          if (r.meta.changes) break
          if (attempt === retries) return json({ error: 'Có thay đổi đồng thời. Vui lòng thử lại.' }, 409)
        }
      }
    }
    // Keep the legacy single-user demo untouched. New samples are private by default.
    const rows = (
      await db
        .prepare(
          `SELECT id,revision,state FROM clubs WHERE id <> 'banmai'
      AND (id=? OR id=? OR json_extract(state,'$.private')=0
      OR EXISTS(SELECT 1 FROM json_each(clubs.state,'$.members') m WHERE json_extract(m.value,'$.device')=?))
      ORDER BY rowid DESC`,
        )
        .bind(ownKey, target, dev)
        .all<Row>()
    ).results
    if (test !== 'guest' && !rows.some((r) => r.id === ownKey)) {
      await db
        .prepare('INSERT OR IGNORE INTO clubs(id,state) VALUES (?,?)')
        .bind(ownKey, JSON.stringify(sample()))
        .run()
      rows.push((await db.prepare('SELECT * FROM clubs WHERE id=?').bind(ownKey).first<Row>())!)
    }
    return json({
      teams: rows
        .map((r) => view(forViewer(JSON.parse(r.state), ownKey), dev, test, invite, r.revision))
        .filter(Boolean),
      selected,
    })
  } catch (e) {
    const msg = (e as Error).message
    if (/D1_|SQLITE|internal error|not a function|Cannot read|too big|durable/i.test(msg)) {
      console.error(e)
      return json({ error: 'Không thể lưu thay đổi. Vui lòng thử lại.' }, 500)
    }
    return json({ error: msg }, 400)
  }
}
export const GET = handle
export const POST = handle
