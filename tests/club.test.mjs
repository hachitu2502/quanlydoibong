import test from 'node:test'
import assert from 'node:assert/strict'
import { registerHooks } from 'node:module'
registerHooks({
  resolve(specifier, ctx, next) {
    if (specifier === './club' && ctx.parentURL.endsWith('/lib/service.ts')) return next('./club.ts', ctx)
    return next(specifier, ctx)
  },
})
const { seed, view, identity, execute, createClub } = await import('../lib/service.ts')
const { participants, randomize, totals, feeBalance, feeId, period, VNdate, pos } = await import(
  '../lib/club.ts'
)
const device = crypto.randomUUID()
const run = (t, role, action, values = {}) => execute(t, device, role, { action, ...values })
const info = () => ({
  name: 'Tuấn Nam',
  nick: 'Nam',
  birth: 1995,
  no: 66,
  since: period(),
  phone: '0900000000',
  main: [pos[1], pos[2]],
  alt: [pos[3]],
})
test('Demo with 18 unique players, two roles for staff, treasurer, keeper and notifications', () => {
  const t = seed()
  assert.equal(t.members.length, 18)
  assert.equal(new Set(t.members.map((x) => x.avatar)).size, 18)
  assert.equal(participants(t.matches[0]).length, 16)
  assert.equal(totals(t, 'p1').played, 8)
  assert.ok(totals(t, 'p1').clean >= 2)
  assert.equal(view(t, device, 'p1', '', 1).notices.length, 2)
  assert.equal(view(t, device, 'p0', '', 1).notices.length, 3)
  assert.equal(feeBalance(t), 1380000)
})
test('A private club needs its own invitation. Demo identity never grants real team rights', () => {
  const t = createClub({ team: { ...seed(), private: true }, player: info() }, 'a')
  assert.equal(view(t, device, 'p0', '', 1), null)
  assert.equal(identity(t, device, 'p0'), undefined)
  assert.equal(view(t, device, 'p0', t.invite, 1).members.length, 0)
  assert.throws(() => run(t, 'p0', 'join', { player: { ...info(), no: 33 } }))
  run(t, 'p0', 'join', { player: { ...info(), no: 33 }, invite: t.invite })
  const u = view(t, device, 'p0', '', 2)
  assert.equal(u.members[0].phone, '')
  assert.equal(u.members[1].phone, info().phone)
  assert.equal(u.invite, '')
  assert.equal(u.members[0].device, undefined)
  assert.throws(() => run(t, 'p0', 'settings', { team: t }))
})
test('Join immediately. Verify, review changes, preserve previously approved data, reverify', () => {
  const t = seed()
  assert.throws(() => run(t, 'guest', 'join', { player: { ...info(), no: 1 } }))
  assert.throws(() => run(t, 'guest', 'join', { player: { ...info(), alt: [pos[2]] } }))
  run(t, 'guest', 'join', { player: info() })
  const u = identity(t, device, 'own'),
    playerId = u.id
  assert.equal(u.verified, false)
  assert.throws(() => run(t, 'own', 'verify', { playerId, ok: true }))
  run(t, 'p3', 'verify', { playerId, ok: true })
  assert.equal(u.verified, true)
  run(t, 'own', 'profile', { player: { ...info(), nick: 'Kiên' } })
  assert.equal(u.verified, false)
  assert.equal(u.nick, 'Nam')
  assert.equal(view(t, device, 'p4', '', 1).members.at(-1).pending, undefined)
  run(t, 'p0', 'verify', { playerId, ok: false, reason: 'Kiểm tra tên' })
  assert.equal(u.reason, 'Kiểm tra tên')
  run(t, 'own', 'profile', { player: { ...info(), nick: 'Cò' } })
  run(t, 'p0', 'verify', { playerId, ok: true })
  assert.equal(u.nick, 'Cò')
  assert.equal(u.pending, undefined)
})
test('Captain assigns vice captains and treasurers. Only leaders may set up and announce matches', () => {
  const t = seed()
  assert.throws(() => run(t, 'p3', 'role', { role: 2, playerId: 'p1' }))
  run(t, 'p0', 'role', { role: 2, playerId: 'p1' })
  run(t, 'p1', 'settings', { team: { ...t, name: 'Đội mới' } })
  assert.equal(t.name, 'Đội mới')
  run(t, 'p1', 'broadcast', { text: 'Hẹn 19h' })
  assert.match(t.notices[0].txt, /Hẹn 19h/)
  assert.throws(() => run(t, 'p4', 'newMatch', t.matches[0]))
  run(t, 'p3', 'newMatch', { ...t.matches[0], internal: false, opponent: 'Đội khách' })
  assert.equal(t.matches[0].status, 'open')
  assert.deepEqual(t.matches[0].replies, {})
  run(t, 'p3', 'cancel', { match: t.matches[0].id })
  assert.equal(t.matches[0].status, 'cancel')
})
test('Positions, even sides, no doubles and all remaining players on the bench for every format', () => {
  const t = seed()
  for (const size of [5, 7, 9, 11])
    for (const internal of [true, false])
      for (let n = 1; n <= 18; n++) {
        const m = {
          ...t.matches[0],
          size,
          internal,
          replies: Object.fromEntries(t.members.slice(0, n).map((p) => [p.id, 'yes'])),
        }
        const slots = randomize(m, t.members)
        const assigned = slots.filter((s) => s.player)
        assert.equal(slots.length, size * (internal ? 2 : 1))
        assert.equal(assigned.length, Math.min(n, slots.length))
        assert.equal(new Set(assigned.map((s) => s.player)).size, assigned.length)
        if (internal)
          assert.ok(Math.abs(assigned.filter((s) => s.side === 'A').length * 2 - assigned.length) <= 1)
        if (n > 10)
          assert.ok(
            assigned.filter((s) => s.position === pos[0]).every((s) => ['p1', 'p10'].includes(s.player)),
          )
      }
})
test('Manual swaps persist, withdrawing frees the slot and a player cannot answer for another', () => {
  const t = seed(),
    m = t.matches[0],
    match = m.id
  assert.throws(() => run(t, 'p2', 'reply', { match, playerId: 'p1', reply: 'no' }))
  run(t, 'p0', 'draw', { match })
  const ids = m.slots.map((s) => s.player).reverse()
  run(t, 'p3', 'lineup', { match, ids })
  assert.deepEqual(
    m.slots.map((s) => s.player),
    ids,
  )
  assert.throws(() => run(t, 'p0', 'lineup', { match, ids: ids.map(() => ids[0]) }))
  run(t, ids[0], 'reply', { match, playerId: ids[0], reply: 'no' })
  assert.equal(m.slots[0].player, '')
})
test('Played roster controls monthly statistics. Edits replace existing data and honor permissions', () => {
  const t = seed(),
    m = t.matches[0],
    match = m.id,
    month = m.date.slice(0, 7),
    before = totals(t, 'p2', month)
  run(t, 'p3', 'end', { match, played: ['p1', 'p2'], a: 3, b: 0 })
  const stat = { match, playerId: 'p2', goals: 2, assists: 1, clean: true }
  assert.throws(() => run(t, 'p1', 'stats', stat))
  assert.throws(() => run(t, 'p0', 'stats', { ...stat, playerId: 'p0' }))
  run(t, 'p2', 'stats', stat)
  run(t, 'p0', 'stats', { ...stat, goals: 1 })
  assert.equal(m.stats.p2.clean, false)
  assert.equal(totals(t, 'p2', month).played, before.played + 1)
  assert.equal(totals(t, 'p2', month).goals, before.goals + 1)
  run(t, 'p1', 'stats', { ...stat, playerId: 'p1', goals: 0 })
  assert.equal(m.stats.p1.clean, true)
  assert.throws(() => run(t, 'p3', 'reply', { match, playerId: 'p1', reply: 'no' }))
})
test('Funds include only confirmed receipts, prevent duplicates, allow return and re-report', () => {
  const t = seed(),
    args = { month: period(), playerId: 'p0' },
    start = feeBalance(t)
  run(t, 'p0', 'payment', { ...args, pay: 'report' })
  assert.equal(feeBalance(t), start)
  assert.throws(() => run(t, 'p3', 'payment', { ...args, pay: 'approve' }))
  run(t, 'p4', 'payment', { ...args, pay: 'return' })
  run(t, 'p0', 'payment', { ...args, pay: 'report' })
  run(t, 'p4', 'payment', { ...args, pay: 'approve' })
  assert.throws(() => run(t, 'p4', 'payment', { ...args, pay: 'approve' }))
  assert.equal(feeBalance(t), start + 150000)
  run(t, 'p4', 'entry', { desc: 'Nước uống', value: -30000 })
  assert.equal(feeBalance(t), start + 120000)
  assert.throws(() => run(t, 'p1', 'entry', { desc: 'Bóng', value: -100000 }))
})
test('Monthly and per-match charges do not overlap. Fine reasons are private', () => {
  const t = seed(),
    match = t.matches[0].id
  t.fees = []
  t.matches[0].date = VNdate()
  run(t, 'p3', 'end', { match, played: ['p1', 'p2'], a: 0, b: 0 })
  const opts = { month: period(), amount: 40000, receiver: 'Nam', people: ['p1'] }
  run(t, 'p4', 'newFee', { ...opts, kind: 'month' })
  assert.throws(() => run(t, 'p4', 'newFee', { ...opts, kind: 'match', match }))
  assert.throws(() => run(t, 'p4', 'newFee', { ...opts, kind: 'match', match, people: ['p3'] }))
  run(t, 'p4', 'newFee', { ...opts, kind: 'match', match, people: ['p2'] })
  run(t, 'p4', 'newFee', { ...opts, kind: 'fine', memo: 'Quên áo' })
  assert.ok(!JSON.stringify(view(t, device, 'p2', '', 4)).includes('Quên áo'))
  assert.match(JSON.stringify(view(t, device, 'p1', '', 4)), /Quên áo/)
  const month = feeId(t.fees[0])
  run(t, 'p1', 'payment', { month, playerId: 'p1', pay: 'report' })
  run(t, 'p4', 'payment', { month, playerId: 'p1', pay: 'approve' })
  assert.equal(feeBalance(t), 40000 - 720000)
})

test('Team QR grants access to join, never the role of the owner. Rotation invalidates prior links', async () => {
  const { demoKey, forViewer } = await import('../lib/service.ts')
  const owner = crypto.randomUUID(),
    friend = crypto.randomUUID()
  const team = seed(),
    ownerKey = await demoKey(owner),
    guestKey = await demoKey(friend)
  team.id = ownerKey
  team.private = true
  const invite = team.invite
  const sample = forViewer(structuredClone(team), ownerKey)
  const guest = forViewer(structuredClone(team), guestKey)
  assert.equal(identity(sample, owner, 'p0').role, 1)
  assert.equal(identity(guest, friend, 'p0'), undefined)
  assert.equal(view(guest, friend, 'p0', '', 1), null)
  assert.equal(view(guest, friend, 'guest', invite, 1).members.length, 0)
  assert.throws(() => execute(guest, friend, 'p0', { action: 'rotateInvite' }))
  execute(guest, friend, 'p0', { action: 'join', player: info(), invite })
  assert.equal(identity(guest, friend, 'p0').role, 0)
  assert.equal(identity(guest, friend, 'p3').verified, false)
  assert.throws(() => execute(guest, friend, 'p0', { action: 'broadcast', text: 'no' }))
  assert.equal(view(guest, friend, 'p0', '', 2).invite, '')
  const a = forViewer(guest, ownerKey)
  execute(a, owner, 'p0', { action: 'rotateInvite' })
  assert.notEqual(a.invite, invite)
  const outsider = forViewer(a, await demoKey('test'))
  assert.equal(view(outsider, 'test', 'p0', invite, 3), null)
  assert.throws(() =>
    execute(outsider, 'test', 'p0', { action: 'join', player: { ...info(), no: 99 }, invite }),
  )
  assert.equal(view(outsider, 'test', 'p0', a.invite, 3).name, 'FC Ban Mai')
  assert.equal(view(outsider, friend, 'p0', '', 3).me, identity(outsider, friend, 'p0').id)
})
