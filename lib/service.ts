import {
  uid,
  pos,
  period,
  VNdate,
  admin,
  finance,
  participants,
  labelMatch,
  randomize,
  blankProfile,
  feeId,
  feeTitle,
  fmtDate,
} from './club'
import type { Club, Settings, Info, Match, Member, Fee, News } from './club'
type Data = Record<string, any>
function check(ok: any, msg: string): asserts ok {
  if (!ok) throw new Error(msg)
}
const clean = (s: unknown, len = 100) =>
  String(s ?? '')
    .trim()
    .slice(0, len)
const checkMonth = (m: string) => /^\d{4}-(0[1-9]|1[0-2])$/.test(m)
const checkDate = (d: string) =>
  /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d)) && new Date(d).toISOString().slice(0, 10) === d
const isNumber = (v: number, lo: number, hi: number) => Number.isInteger(v) && v >= lo && v <= hi
function media(s: string) {
  return typeof s === 'string' &&
    /^(?:\/api\/image\?id=[a-f\d-]{36}|portrait(?:1[0-7]|[0-9])|sun|banmai)$/.test(s)
    ? s
    : ''
}
function settings(v: Data): Settings {
  const t = {
    name: clean(v.name, 60),
    short: clean(v.short, 10).toUpperCase(),
    founded: clean(v.founded),
    area: clean(v.area),
    stadium: clean(v.stadium, 120),
    desc: clean(v.desc, 600),
    logo: media(v.logo),
    cover: media(v.cover),
    private: !!v.private,
  }
  check(t.name && t.short && t.area, 'Nhập tên đội, tên viết tắt và chọn khu vực.')
  check(checkDate(t.founded) && t.founded <= VNdate(), 'Kiểm tra lại ngày thành lập.')
  return t
}
function profile(v: Data, t: Club, selfId?: string): Info {
  const k = {
    name: clean(v.name, 45),
    nick: clean(v.nick, 28),
    phone: clean(v.phone, 20),
    no: +v.no,
    birth: +v.birth,
    main: pos.filter((x) => v.main?.includes(x)),
    alt: pos.filter((x) => v.alt?.includes(x)),
    since: clean(v.since),
    avatar: media(v.avatar),
  }
  check(k.name && k.nick, 'Cần tên và biệt danh.')
  check(isNumber(k.no, 1, 99), 'Chọn số áo từ 1 đến 99.')
  check(
    !t.members.some((m) => m.id !== selfId && (m.no === k.no || m.pending?.no === k.no)),
    'Số áo đã có người chọn. Hãy chọn số khác.',
  )
  check(isNumber(k.birth, 1900, +VNdate().slice(0, 4)), 'Năm sinh chưa hợp lệ.')
  check(
    k.main.length && k.alt.every((a) => !k.main.includes(a)),
    'Chọn vị trí chính và tránh trùng với vị trí phụ.',
  )
  check(
    checkMonth(k.since) && k.since <= period() && +k.since.slice(0, 4) >= k.birth,
    'Tháng vào đội chưa hợp lệ.',
  )
  check(!k.phone || /^\+?[0-9]{8,15}$/.test(k.phone.replace(/[ .-]/g, '')), 'Hãy kiểm tra lại số điện thoại.')
  return k
}
export function createClub(v: Data, device: string) {
  const t: Club = {
    ...settings(v.team),
    id: uid(),
    invite: uid(),
    members: [],
    matches: [],
    entries: [],
    fees: [],
    notices: [],
  }
  t.members.push({ ...profile(v.player, t), device, id: uid(), role: 1, verified: true })
  return t
}
export function seed() {
  const data: [string, string, number, number, number][] = [
    ['Hoàng Long', 'Leo', 8, 2, 1],
    ['Ngọc Minh', 'Mèo', 1, 0, 1],
    ['Minh Quân', 'Gió', 7, 2, 3],
    ['Quốc Trung', 'Ken', 2, 1, 2],
    ['Đức Việt', 'Vịt', 11, 2, 1],
    ['Anh Tùng', 'Sóc', 3, 1, 2],
    ['Hải Sơn', 'Sơn Núi', 5, 1, 0],
    ['Quốc Nam', 'Nam Rô', 9, 3, 2],
    ['Gia Bảo', 'Bắp', 6, 2, 1],
    ['Minh Đức', 'Đậu', 10, 3, 2],
    ['Hùng Dũng', 'Gấu', 13, 0, 1],
    ['Tuấn Kiệt', 'Tí', 14, 1, 2],
    ['Bảo An', 'An', 16, 2, 3],
    ['Văn Phúc', 'Phúc', 4, 1, 2],
    ['Hải Đăng', 'Đen', 12, 2, 1],
    ['Nhật Tân', 'Tân', 18, 3, 2],
    ['Anh Tú', 'Tôm', 17, 3, 2],
    ['Quang Huy', 'Huy', 15, 1, 2],
  ]
  const t: Club = {
    id: 'banmai',
    ownDemo: true,
    invite: uid(),
    name: 'FC Ban Mai',
    short: 'BM',
    area: 'Hà Nội',
    founded: '2022-08-02',
    stadium: 'Sân 02, Cầu Giấy',
    desc: 'Hẹn nhau trên sân mỗi tuần. Đá hết mình, vui hết cỡ!',
    logo: 'sun',
    cover: 'banmai',
    private: false,
    members: [],
    matches: [],
    fees: [],
    notices: [],
    entries: [],
  }
  t.members = data.map(([name, nick, no, primary, other], i) => ({
    ...blankProfile(),
    id: 'p' + i,
    name,
    nick,
    no,
    main: [pos[primary]],
    alt: [pos[other]],
    since: ['2022-08', '2024-03', '2025-05', '2023-02'][i % 4],
    birth: 1994 + (i % 9),
    avatar: 'portrait' + i,
    role: i === 0 ? 1 : i === 3 ? 2 : i === 4 ? 3 : 0,
    verified: i !== 17,
  }))
  const demo = (d: number, internal: boolean, key: string): Match => ({
    id: key,
    date: VNdate(d),
    place: t.stadium,
    time: '19:00',
    note: 'Tập trung trước giờ bóng lăn 15 phút.',
    internal,
    opponent: internal ? '' : 'FC Sóng Xanh',
    size: 7,
    status: d > 0 ? 'open' : 'done',
    replies: {},
    slots: [],
    played: [],
    score: '',
    stats: {},
  })
  const live = demo(1, true, 'toi-mai')
  t.members.slice(1, 17).forEach((p, i) => (live.replies[p.id] = i === 8 ? 'late' : 'yes'))
  live.replies.p17 = 'no'
  t.matches.push(live)
  for (let j = 0; j < 8; j++) {
    const m = demo(-1 - j * 6, j % 2 === 1, 'tran-' + j)
    m.played = t.members
      .filter(
        (p, i) =>
          [0, 1, 2, 7].includes(i) ||
          (i !== 17 && (m.internal || i !== 10) && (i + j * 3) % 17 < (m.internal ? 15 : 11)),
      )
      .map((p) => p.id)
    m.played.forEach((id) => {
      m.replies[id] = 'yes'
      m.stats[id] = { goals: 0, assists: 0, clean: false }
    })
    m.slots = randomize(m, t.members)
    const a = [3, 2, 4, 2][j % 4],
      b = [0, 2, 1, 3, 1, 2, 0, 1][j]
    m.score = a + ' – ' + b
    for (const side of m.internal ? ['A', 'B'] : ['A']) {
      const field = m.slots.filter((s) => s.side === side && s.player)
      const keeper = field.find((s) => s.position === pos[0])
      if (keeper) m.stats[keeper.player].clean = side === 'A' && b === 0
      const ids = field
        .filter((s) => s.position !== pos[0])
        .map((s) => s.player)
        .reverse()
      for (let n = 0; n < (side === 'A' ? a : b) && ids.length; n++) {
        m.stats[ids[(n + (j % 2)) % ids.length]].goals++
        if ((n + j) % 4 !== 0) m.stats[ids[(n + (j % 2) + 2) % ids.length]].assists++
      }
    }
    t.matches.push(m)
  }
  const fee: Fee = {
    month: period(),
    amount: 150000,
    bank: '',
    memo: 'Quỹ sân và nước uống',
    receiver: 'Đức Việt',
    payments: {},
    people: t.members.slice(0, 16).map((m) => m.id),
  }
  t.members
    .slice(1, 16)
    .forEach(
      (p, i) => (fee.payments[p.id] = { status: i === 2 ? 'reported' : 'paid', at: Date.now() - 500000 }),
    )
  const last = t.matches.find(
    (m) => m.status === 'done' && m.played.includes('p16') && m.date.startsWith(period()),
  )
  t.fees = [fee]
  if (last)
    t.fees.push({
      id: uid(),
      month: period(),
      kind: 'match',
      match: last.id,
      title: 'Tiền trận ' + fmtDate(last.date),
      memo: 'Phí cho người đóng theo trận',
      people: ['p16'],
      amount: 50000,
      receiver: 'Đức Việt',
      bank: '',
      payments: {},
    })
  t.entries = [
    { date: VNdate(-1), desc: 'Nước uống', value: -80000, id: uid() },
    { date: VNdate(-1), desc: 'Tiền sân', value: -640000, id: uid() },
  ]
  t.notices = [
    {
      id: uid(),
      txt: 'Đã mở điểm danh trận nội bộ ngày mai.',
      match: live.id,
      tab: 'match',
      ts: Date.now() - 600000,
    },
    {
      id: uid(),
      txt: 'Quang Huy vừa vào đội và cần xác nhận hồ sơ.',
      target: 'staff',
      tab: 'home',
      ts: Date.now() - 3600000,
    },
    { id: uid(), txt: 'Đã mở thu quỹ tháng này.', tab: 'fund', ts: Date.now() - 7200000 },
  ]
  return t
}
// The database key is derived from the local device identifier. Seeing a link to
// another device's sample club never grants permission to impersonate its captain.
export async function demoKey(device: string) {
  const bytes = new TextEncoder().encode('dacung/demo/' + device)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return (
    'demo-' + Array.from(new Uint8Array(digest).slice(0, 16), (x) => x.toString(16).padStart(2, '0')).join('')
  )
}
export function forViewer(t: Club, ownKey: string) {
  t.ownDemo = t.id === ownKey
  return t
}
export function identity(t: Club, dev: string, test: string) {
  if (t.ownDemo && /^p([0-9]|1[0-7])$/.test(test)) return t.members.find((m) => m.id === test)
  if (test === 'guest' && t.ownDemo) return
  return t.members.find((m) => m.device === dev)
}
export function view(t: Club, dev: string, test: string, invite: string, rev: number) {
  const who = identity(t, dev, test)
  const head = {
    id: t.id,
    ownDemo: t.ownDemo,
    name: t.name,
    logo: t.logo,
    area: t.area,
    cover: t.cover,
    desc: t.desc,
    stadium: t.stadium,
    short: t.short,
    private: t.private,
    count: t.members.length,
    founded: t.founded,
    rev,
  }
  if (!who)
    return t.private && !t.ownDemo && invite !== t.invite
      ? null
      : {
          ...head,
          invite: t.private ? t.invite : '',
          members: [],
          notices: [],
          matches: [],
          entries: [],
          fees: [],
        }
  const manager = admin(who)
  return {
    ...t,
    rev,
    me: who.id,
    invite: manager ? t.invite : '',
    count: t.members.length,
    members: t.members.map(({ device: _, ...m }) =>
      manager || m.id === who.id ? m : { ...m, phone: '', pending: undefined, reason: undefined },
    ),
    fees: t.fees.map((f) =>
      finance(who)
        ? f
        : {
            ...f,
            ...(!f.people.includes(who.id)
              ? { memo: '', bank: '', ...(f.kind === 'fine' ? { title: 'Tiền phạt' } : {}) }
              : {}),
            people: f.people.filter((id) => id === who.id),
            payments: f.payments[who.id] ? { [who.id]: f.payments[who.id] } : {},
            total: Object.values(f.payments).filter((x) => x.status === 'paid').length * f.amount,
          },
    ),
    notices: t.notices.filter(
      (n) =>
        !n.target ||
        n.target === who.id ||
        (n.target.startsWith('fee:') &&
          t.fees.some((f) => feeId(f) === n.target!.slice(4) && (finance(who) || f.people.includes(who.id)))) ||
        (n.target === 'staff' && manager) ||
        (n.target === 'money' && finance(who)),
    ),
  }
}
export function execute(t: Club, dev: string, test: string, b: Data) {
  const p = identity(t, dev, test),
    action = b.action
  function notify(txt: string, tab = 'home', target?: string, match?: string) {
    const msg: News = { id: uid(), txt, tab, target, match, ts: Date.now() }
    t.notices = [msg, ...t.notices].slice(0, 90)
  }
  const member = (id: string) => t.members.find((x) => x.id === id)
  if (action === 'join') {
    check(!t.private || b.invite === t.invite, 'Cần đường dẫn mời hợp lệ.')
    check(!p && !t.members.some((m) => m.device === dev), 'Bạn đã tham gia đội này. Hãy mở hồ sơ của bạn.')
    const info = profile(b.player, t)
    t.members.push({ ...info, role: 0, verified: false, id: uid(), device: dev })
    notify(info.name + ' vừa vào đội. Hãy xác nhận hồ sơ.', 'home', 'staff')
    return
  }
  check(p, 'Bạn cần tham gia đội.')
  const managed = admin(p)
  if (
    [
      'rotateInvite',
      'settings',
      'verify',
      'role',
      'newMatch',
      'lineup',
      'draw',
      'end',
      'cancel',
      'broadcast',
      'editMatch',
    ].includes(action)
  )
    check(managed, 'Chỉ đội trưởng và đội phó có quyền này.')
  const other = member(b.playerId)
  if (action === 'rotateInvite') {
    check(t.private, 'Đội công khai không cần mã mời riêng.')
    t.invite = uid()
    return
  }
  if (action === 'settings') {
    const s = settings(b.team)
    if (s.private !== t.private) t.invite = uid()
    Object.assign(t, s)
    notify('Thông tin đội vừa được cập nhật.')
    return
  }
  if (action === 'profile') {
    const info = profile(b.player, t, p.id)
    if (p.verified || p.pending) p.pending = info
    else Object.assign(p, info)
    p.verified = false
    p.reason = ''
    notify(info.name + ' đề nghị xác nhận thông tin mới.', 'home', 'staff')
    return
  }
  if (action === 'role') {
    check(
      p.role === 1 && other && other.role !== 1 && [0, 2, 3].includes(b.role),
      'Chỉ đội trưởng được phân quyền.',
    )
    other.role = b.role
    notify('Vai trò trong đội của bạn vừa thay đổi.', 'me', other.id)
    return
  }
  if (action === 'verify') {
    check(other && !other.verified && other !== p, 'Hồ sơ đã duyệt hoặc bạn đang tự duyệt hồ sơ.')
    if (b.ok) {
      Object.assign(other, other.pending || {})
      delete other.pending
      other.verified = true
      other.reason = ''
    } else {
      other.reason = clean(b.reason, 150) || 'Kiểm tra lại các thông tin.'
    }
    notify(b.ok ? 'Hồ sơ của bạn đã được xác nhận.' : 'Hãy sửa hồ sơ: ' + other.reason, 'me', other.id)
    return
  }
  if (action === 'broadcast') {
    const txt = clean(b.text, 350)
    check(txt, 'Nhập nội dung thông báo.')
    notify(p.name + ': ' + txt)
    return
  }
  if (['newFee', 'payment', 'entry'].includes(action)) {
    if (action !== 'payment') check(finance(p), 'Bạn không có quyền quản lý quỹ.')
    if (action === 'newFee') {
      const kind = b.kind || 'month'
      check(['month', 'match', 'fine'].includes(kind) && checkMonth(b.month), 'Chọn loại thu và tháng hợp lệ.')
      const all = t.members.map((m) => m.id),
        people = [...new Set<string>(Array.isArray(b.people) ? b.people : all)]
      check(people.length && people.every((k) => all.includes(k)), 'Chọn ít nhất một người trong đội.')
      check(isNumber(+b.amount, 1000, 100000000) && clean(b.receiver), 'Kiểm tra số tiền và người nhận.')
      const fee: Fee = {
        kind,
        month: b.month,
        amount: +b.amount,
        receiver: clean(b.receiver),
        bank: clean(b.bank, 140),
        memo: clean(b.memo, 160),
        people,
        payments: {},
      }
      const overlaps = (x: Fee) => x.month === fee.month && x.people.some((id) => people.includes(id))
      if (kind === 'month') {
        check(
          !t.fees.some((f) => f.month === fee.month && (f.kind || 'month') === 'month'),
          'Tháng này đã có kỳ quỹ.',
        )
        check(
          !t.fees.some((f) => f.kind === 'match' && overlaps(f)),
          'Bỏ chọn người đã có phí từng trận tháng này.',
        )
      } else if (kind === 'match') {
        const game = t.matches.find((m) => m.id === b.match && m.status === 'done')
        check(
          game && people.every((k) => game.played.includes(k)),
          'Chỉ thu của người thực đá trong trận đã chốt.',
        )
        fee.month = game.date.slice(0, 7)
        check(!t.fees.some((f) => f.match === game.id), 'Trận này đã có phiếu thu.')
        check(
          !t.fees.some((f) => (f.kind || 'month') === 'month' && overlaps(f)),
          'Cầu thủ đã thuộc quỹ tháng, không thu thêm theo trận.',
        )
        fee.id = uid()
        fee.match = game.id
        fee.title = 'Tiền trận ' + fmtDate(game.date) + ' · ' + game.time
      } else {
        check(fee.memo, 'Ghi lý do phạt.')
        fee.id = uid()
        fee.title = 'Phạt · ' + fee.memo.slice(0, 55)
      }
      t.fees.unshift(fee)
      notify('Khoản cần đóng: ' + feeTitle(fee) + '.', 'fund', 'fee:' + feeId(fee), feeId(fee))
      return
    }
    if (action === 'entry') {
      check(
        isNumber(+b.value, -1000000000, 1000000000) && +b.value && clean(b.desc),
        'Kiểm tra nội dung và số tiền.',
      )
      t.entries.unshift({ value: +b.value, id: uid(), date: VNdate(), desc: clean(b.desc, 160) })
      notify('Sổ quỹ vừa cập nhật: ' + clean(b.desc), 'fund')
      return
    }
    const f = t.fees.find((f) => feeId(f) === b.month)
    check(f && other && f.people.includes(other.id), 'Không có phiếu thu.')
    const old = f.payments[other.id]
    check(!old || old.status !== 'paid', 'Đã nhận khoản này.')
    if (b.pay === 'report') {
      check(!old && p === other, 'Đã báo chuyển hoặc sai người nộp.')
      f.payments[p.id] = { status: 'reported', at: Date.now() }
      notify(p.name + ' đã báo chuyển tiền quỹ.', 'fund', 'money')
    } else {
      check(finance(p) && ['approve', 'return'].includes(b.pay), 'Cần người quản lý quỹ xác nhận.')
      if (b.pay === 'return') {
        check(old?.status === 'reported', 'Không có yêu cầu.')
        delete f.payments[other.id]
        notify('Vui lòng kiểm tra lại khoản chuyển quỹ.', 'fund', other.id)
      } else {
        f.payments[other.id] = { status: 'paid', at: Date.now() }
        notify('Đã nhận tiền quỹ của bạn.', 'fund', other.id)
      }
    }
    return
  }
  const m = t.matches.find((m) => m.id === b.match)
  if (action === 'newMatch' || action === 'editMatch') {
    const s = {
      internal: !!b.internal,
      opponent: b.internal ? '' : clean(b.opponent, 55),
      size: +b.size,
      date: clean(b.date),
      time: clean(b.time),
      place: clean(b.place, 120),
      note: clean(b.note, 250),
    }
    check(
      (s.internal || s.opponent) &&
        [5, 7, 9, 11].includes(s.size) &&
        checkDate(s.date) &&
        /^([01]\d|2[0-3]):[0-5]\d$/.test(s.time) &&
        s.place,
      'Kiểm tra giờ, sân và đối thủ.',
    )
    if (action === 'editMatch') {
      check(m && m.status === 'open', 'Trận không còn mở.')
      if (s.internal !== m.internal || s.size !== m.size) m.slots = []
      Object.assign(m, s)
      notify('Đã cập nhật trận ' + labelMatch(m) + '.', 'match', undefined, m.id)
    } else {
      const id = uid()
      t.matches.unshift({ ...s, id, status: 'open', played: [], slots: [], replies: {}, stats: {}, score: '' })
      notify(
        'Mời điểm danh: ' +
          labelMatch(t.matches[0]) +
          ' · ' +
          s.time +
          ' ngày ' +
          s.date.split('-').reverse().join('/'),
        'match',
        undefined,
        id,
      )
    }
    return
  }
  check(m, 'Không thấy trận đấu.')
  if (action === 'stats') {
    check(
      m.status === 'done' && other && m.played.includes(other.id) && (managed || other === p),
      'Chỉ nhập thống kê người thực đá, đúng quyền.',
    )
    check(isNumber(+b.goals, 0, 99) && isNumber(+b.assists, 0, 99), 'Chỉ số chưa hợp lệ.')
    const keeper =
      [...other.main, ...other.alt].includes(pos[0]) ||
      m.slots.some((s) => s.player === other.id && s.position === pos[0])
    m.stats[other.id] = { goals: +b.goals, assists: +b.assists, clean: keeper && !!b.clean }
    if (other !== p || !managed)
      notify(
        p.name + (other === p ? ' vừa nhập thống kê sau trận.' : ' đã cập nhật chỉ số của bạn.'),
        'match',
        managed ? other.id : 'staff',
        m.id,
      )
    return
  }
  check(m.status === 'open', 'Trận này đã đóng điểm danh.')
  if (action === 'reply') {
    check(
      other && (managed || p === other) && ['yes', 'late', 'no', ''].includes(b.reply),
      'Không thể điểm danh.',
    )
    if (b.reply) m.replies[other.id] = b.reply
    else delete m.replies[other.id]
    if (!participants(m).includes(other.id))
      m.slots.forEach((s) => {
        if (s.player === other.id) s.player = ''
      })
    return
  }
  if (action === 'draw') {
    check(participants(m).length, 'Chưa có người nhận lời.')
    m.slots = randomize(m, t.members)
    return
  }
  if (action === 'lineup') {
    const shape = randomize(m, t.members)
    const ids = b.ids
    check(
      Array.isArray(ids) &&
        ids.length === shape.length &&
        ids.every((x) => x === '' || participants(m).includes(x)),
      'Danh sách đã đổi, hãy thử chia lại.',
    )
    const valid = ids.filter(Boolean)
    check(valid.length === new Set(valid).size, 'Một cầu thủ chỉ được xếp một vị trí.')
    m.slots = shape.map((s, i) => ({ ...s, player: ids[i] }))
    notify('Đội hình vừa được cập nhật.', 'match', undefined, m.id)
    return
  }
  if (action === 'cancel') {
    m.status = 'cancel'
    notify('Đã hủy trận ' + labelMatch(m) + '.', 'match', undefined, m.id)
    return
  }
  if (action === 'end') {
    check(
      Array.isArray(b.played) && b.played.length && b.played.every((id: string) => member(id)),
      'Chọn người thực đá.',
    )
    check(isNumber(+b.a, 0, 99) && isNumber(+b.b, 0, 99), 'Tỉ số không hợp lệ.')
    m.played = [...new Set<string>(b.played)]
    m.status = 'done'
    m.score = +b.a + ' – ' + +b.b
    notify(
      (m.internal ? 'Trận nội bộ' : 'Trận gặp ' + m.opponent) + ' đã kết thúc. Hãy nhập bàn thắng và kiến tạo.',
      'match',
      undefined,
      m.id,
    )
    return
  }
  throw new Error('Thao tác không hợp lệ.')
}
