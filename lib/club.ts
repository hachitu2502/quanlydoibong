export const pos = ['Thủ môn', 'Hậu vệ', 'Tiền vệ', 'Tiền đạo']
export const VNdate = (d = 0) => new Date(Date.now() + 7 * 3600000 + d * 86400000).toISOString().slice(0, 10)
export const period = () => VNdate().slice(0, 7)
export const roles = ['Cầu thủ', 'Đội trưởng', 'Đội phó', 'Quản lý quỹ']
export const admin = (m?: Member) => m?.role === 1 || m?.role === 2
export const finance = (m?: Member) => m?.role === 1 || m?.role === 3
export type Info = {
  name: string
  nick: string
  no: number
  birth: number
  main: string[]
  alt: string[]
  since: string
  phone: string
  avatar: string
}
export type Member = Info & {
  id: string
  role: number
  device?: string
  verified: boolean
  pending?: Info
  reason?: string
}
export type Personal = { goals: number; assists: number; clean: boolean }
export type Slot = { side: string; position: string; player: string }
export type Match = {
  id: string
  internal: boolean
  opponent: string
  size: number
  date: string
  time: string
  place: string
  note: string
  status: 'open' | 'done' | 'cancel'
  replies: Record<string, string>
  slots: Slot[]
  played: string[]
  stats: Record<string, Personal>
  score: string
}
export type Settings = {
  name: string
  short: string
  founded: string
  area: string
  stadium: string
  desc: string
  logo: string
  cover: string
  private: boolean
}
export type News = { id: string; txt: string; match?: string; target?: string; ts: number; tab: string }
export type Payment = { status: 'reported' | 'paid'; at: number }
export type Fee = {
  id?: string
  kind?: 'month' | 'match' | 'fine'
  match?: string
  title?: string
  month: string
  amount: number
  receiver: string
  bank: string
  memo: string
  people: string[]
  payments: Record<string, Payment>
}
export type Entry = { id: string; desc: string; value: number; date: string }
export type Club = Settings & {
  id: string
  invite: string
  ownDemo?: boolean
  members: Member[]
  matches: Match[]
  fees: Fee[]
  entries: Entry[]
  notices: News[]
  me?: string
  rev?: number
  count?: number
}
export function totals(t: Club, id: string, month = '') {
  const done = t.matches.filter((m) => m.status === 'done' && m.date.startsWith(month) && m.played.includes(id))
  const sum = (key: keyof Personal) => done.reduce((v, m) => v + Number(m.stats[id]?.[key] || 0), 0)
  return { played: done.length, goals: sum('goals'), assists: sum('assists'), clean: sum('clean') }
}
export function participants(m: Match) {
  return Object.keys(m.replies).filter((id) => ['yes', 'late'].includes(m.replies[id]))
}
export function formation(n: number) {
  return n === 5 ? [1, 2, 1, 1] : n === 7 ? [1, 2, 3, 1] : n === 9 ? [1, 3, 3, 2] : [1, 4, 4, 2]
}
export function randomize(m: Match, members: Member[]) {
  const pool = participants(m)
    .map((id) => members.find((p) => p.id === id)!)
    .filter(Boolean)
  const shuffle = <T>(a: T[]) => {
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[a[i], a[j]] = [a[j], a[i]]
    }
    return a
  }
  const slots: Slot[] = []
  for (const s of m.internal ? ['A', 'B'] : ['A']) {
    formation(m.size).forEach((count, i) => {
      for (let n = 0; n < count; n++) slots.push({ side: s, position: pos[i], player: '' })
    })
  }
  const pick = (idx: number) => {
    const [p] = pool.splice(idx, 1)
    return p.id
  }
  // Allocate scarce positions first, alternating sides to keep equal numbers even when short.
  const order = [...pos].sort(
    (a, b) => pool.filter((p) => p.main.includes(a)).length - pool.filter((p) => p.main.includes(b)).length,
  )
  if (order[0] !== pos[0]) {
    order.splice(order.indexOf(pos[0]), 1)
    order.unshift(pos[0])
  }
  const rounds: Slot[] = []
  for (const title of order) {
    const a = slots.filter((x) => x.position === title && x.side === 'A'),
      b = slots.filter((x) => x.position === title && x.side === 'B')
    a.forEach((x, i) => rounds.push(...shuffle(b[i] ? [x, b[i]] : [x])))
  }
  for (const slot of rounds) {
    if (!pool.length) break
    shuffle(pool)
    const need = (p: Member) => rounds.some((x) => x !== slot && !x.player && p.main.includes(x.position))
    const good = (p: Member) =>
      p.main.includes(slot.position)
        ? p.main.length === 1
          ? 0
          : 1
        : p.alt.includes(slot.position)
          ? 2
          : need(p)
            ? 5
            : 3
    pool.sort((a, b) => good(a) - good(b) || +(m.replies[a.id] === 'late') - +(m.replies[b.id] === 'late'))
    slot.player = pick(0)
  }
  return slots
}
export const uid = () => crypto.randomUUID()
export const labelMatch = (m: Match) => (m.internal ? 'Đá nội bộ' : 'Gặp ' + m.opponent)
export const fmtDate = (d: string) => d.split('-').reverse().join('/')
export const money = (n: number) => n.toLocaleString('vi-VN') + ' đ'
export const feeId = (f: Fee) => f.id || f.month
export const feeTitle = (f: Fee) => f.title || 'Quỹ ' + f.month.split('-').reverse().join('/')
export const feeBalance = (t: Club) =>
  t.fees.reduce(
    (s, f) => s + Object.values(f.payments).filter((p) => p.status === 'paid').length * f.amount,
    0,
  ) + t.entries.reduce((s, v) => s + v.value, 0)
export const blankProfile = (): Info => ({
  name: '',
  nick: '',
  no: 0,
  birth: 0,
  main: [],
  alt: [],
  since: period(),
  phone: '',
  avatar: '',
})
export const blankClub = (): Settings => ({
  name: '',
  short: '',
  founded: VNdate(),
  area: '',
  stadium: '',
  desc: '',
  logo: '',
  cover: '',
  private: false,
})
