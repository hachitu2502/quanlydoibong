'use client'
import { useEffect, useState, useRef, useContext, createContext, type ReactNode, type FormEvent } from 'react'
import {
  BadgeCheck,
  Bell,
  CalendarDays,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Copy,
  Download,
  Globe2,
  HandCoins,
  ImagePlus,
  Info,
  LayoutGrid,
  Link2,
  Lock,
  MapPin,
  Megaphone,
  Pencil,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Settings2,
  Share,
  Share2,
  Shield,
  Shirt,
  Shuffle,
  Smartphone,
  UserRound,
  Users,
  Wallet,
  WalletCards,
  X,
  ArrowLeftRight,
  ShieldCheck,
  ClipboardCheck,
  MoreVertical,
  RotateCw,
  LoaderCircle,
  CircleCheck,
} from 'lucide-react'
import {
  admin,
  finance,
  uid,
  roles,
  VNdate,
  period,
  fmtDate,
  money,
  pos,
  participants,
  totals,
  blankProfile,
  blankClub,
  labelMatch,
  formation,
  feeId,
  feeTitle,
} from '../lib/club'
import type { Club, Match, Member, Settings, Info as Profile, Fee, Slot, Personal } from '../lib/club'
import { provinces } from '../lib/regions'
import { QRCodeCanvas } from 'qrcode.react'
import { base, api, file, appLink, isTeamLink, onPages, serviceOrigin } from '../lib/web'
import { QrCode } from 'lucide-react'
type Any = Record<string, any>
type Overlay = { name: string; props: Any }
type Nav = { id: string; tab: string; mid: string; invite: string }
const route = (): Nav => {
  const [path, q] = location.hash.slice(1).split('?'),
    [id = '', tab = 'home', mid = ''] = path.split('/')
  return { id, tab, mid, invite: new URLSearchParams(q).get('invite') || '' }
}
const tabs = [
  ['home', 'Đội bóng', Users],
  ['match', 'Điểm danh', CalendarCheck],
  ['fund', 'Đóng quỹ', Wallet],
  ['me', 'Cá nhân', UserRound],
] as const
const localMonth = (s: string) => s.split('-').reverse().join('/')
const showDate = (s: string) =>
  new Date(s + 'T12:00:00+07:00')
    .toLocaleDateString('vi-VN', {
      weekday: 'long',
      day: '2-digit',
      month: '2-digit',
      timeZone: 'Asia/Ho_Chi_Minh',
    })
    .replace(/^./, (s) => s.toUpperCase())
const byDate = (a: Match, b: Match) => (a.date + a.time).localeCompare(b.date + b.time)
const active = (t: Club) => t.matches.filter((m) => m.status === 'open').sort(byDate)
const find = (t: Club, id?: string) => t.members.find((m) => m.id === id)!
const me = (t: Club) => find(t, t.me)
const compact = (n: string) =>
  n
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .slice(-2)
    .join('')
    .toUpperCase()
const cleanSearch = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
const isKeeper = (p: Member) => [...p.main, ...p.alt].includes(pos[0])
function formatPos(a: string[]) {
  return a.join(' · ') || 'Chưa chọn'
}
const enc = encodeURIComponent
const href = (t: Club, tab = 'home', mid = '', invite = false) =>
  '#' + t.id + '/' + tab + (mid ? '/' + mid : '') + (invite && t.invite ? '?invite=' + t.invite : '')
const apiCtx = createContext<{
  teams: Club[]
  nav: Nav
  demo: string
  changeDemo: (v: string) => void
  go: (hash: string) => void
  open: (name: string, props?: Any) => void
  close: () => void
  toast: (s: string) => void
  act: (t: Club | undefined, b: Any, success?: string) => Promise<string | false>
  prompt: any
  installed: boolean
  unread: string[]
  read: (id?: string) => void
  busy: boolean
  notify: boolean
  askNotify: () => void
}>(null!)
const useApp = () => useContext(apiCtx)
function identity() {
  let id = localStorage.getItem('dc_id')
  if (!id) {
    id = uid()
    localStorage.setItem('dc_id', id)
  }
  return id
}
function headers() {
  return {
    'x-device': identity(),
    'x-demo-player': localStorage.getItem('dc_demo') || 'p0',
    'x-invite': /^[0-9a-f-]{36}$/.test(route().invite) ? route().invite : '',
  }
}
function Photo({ idx, cls = '' }: { idx: number; cls?: string }) {
  return (
    <span className={'photo shot' + idx + ' ' + cls} aria-hidden>
      <img src={file('banmai.webp')} alt="" />
    </span>
  )
}
function Portrait({ id }: { id: string }) {
  const i = Number(id.slice(8))
  if (i < 3) return <Photo idx={[1, 0, 2][i]} />
  const n = i - 3
  return (
    <span className="photo gridshot" aria-hidden>
      <img
        src={file('players.webp')}
        alt=""
        style={{ left: -((n % 4) * 101 + 0.5) + '%', top: -(Math.floor(n / 4) * 101 + 0.5) + '%' }}
      />
    </span>
  )
}
function Avatar({ p, size = 40 }: { p?: Partial<Profile>; size?: number }) {
  return (
    <span className="avatar" style={{ width: size, height: size, fontSize: size * 0.35 }}>
      {p?.avatar?.startsWith('portrait') ? (
        <Portrait id={p.avatar} />
      ) : p?.avatar?.startsWith('/') ? (
        <img className="crop" src={api(p.avatar)} alt="" />
      ) : (
        compact(p?.name || 'ĐC')
      )}
    </span>
  )
}
function Logo({ t, size = 48 }: { t: Partial<Settings>; size?: number }) {
  return (
    <span className="crest" style={{ height: size, width: size, fontSize: size * 0.32 }}>
      {t.logo === 'sun' ? (
        <svg viewBox="0 0 64 64" fill="currentColor" aria-hidden>
          <circle cx="32" cy="32" r="31" fill="white" />
          <path d="M14 35a18 18 0 0 1 36 0H14Z" />
          {Array.from({ length: 9 }, (_, i) => (
            <rect
              key={i}
              x="30.5"
              y="9"
              width="3"
              height="6"
              rx="1.5"
              transform={'rotate(' + (i - 4) * 21 + ' 32 35)'}
            />
          ))}
          <rect x="10" y="38" width="44" height="4" rx="2" />
          <rect x="16" y="45" width="32" height="4" rx="2" />
          <rect x="25" y="52" width="14" height="3" rx="1.5" />
        </svg>
      ) : t.logo?.startsWith('/') ? (
        <img alt="" className="crop" src={api(t.logo)} />
      ) : (
        t.short?.slice(0, 3) || <Shield />
      )}
    </span>
  )
}
function Tick({ p }: { p: Member }) {
  return p.verified ? (
    <BadgeCheck className="tick" aria-label="Đã xác nhận" size={18} fill="currentColor" stroke="white" />
  ) : (
    <Clock size={16} className="wait" aria-label="Chờ xác nhận" />
  )
}
function FacePile({ list }: { list: Member[] }) {
  return (
    <span className="pile">
      {list.slice(0, 4).map((p) => (
        <Avatar key={p.id} p={p} size={33} />
      ))}
    </span>
  )
}
function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="empty">
      <div className="bubble">
        <LayoutGrid />
      </div>
      <h3>{title}</h3>
      {children}
    </div>
  )
}
function Tag({ children, kind = '' }: { children: ReactNode; kind?: string }) {
  return <span className={'tag ' + kind}>{children}</span>
}
function Field({ label, children, helper }: { label: string; children: ReactNode; helper?: string }) {
  return (
    <label className="field">
      <span>{label}</span>
      {children}
      {helper && <small>{helper}</small>}
    </label>
  )
}
function Submit({ text }: { text: string }) {
  const { busy } = useApp()
  return (
    <div className="submit">
      <button disabled={busy} className="btn wide" type="submit">
        {busy ? <LoaderCircle className="spin" /> : text}
      </button>
    </div>
  )
}
function Line({
  children,
  onClick,
  sub,
  icon,
  end,
}: {
  children: ReactNode
  onClick?: () => void
  sub?: ReactNode
  icon?: ReactNode
  end?: ReactNode
}) {
  const content = (
    <>
      {icon}
      <span className="grow">
        <strong>{children}</strong>
        {sub && <small>{sub}</small>}
      </span>
      {end || (onClick && <ChevronRight size={18} className="muted" />)}
    </>
  )
  return onClick ? (
    <button className="line" onClick={onClick}>
      {content}
    </button>
  ) : (
    <div className="line">{content}</div>
  )
}
function Modal({ title, children, wide = false }: { title: string; children: ReactNode; wide?: boolean }) {
  const { close } = useApp()
  const el = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = el.current!
    d.showModal()
    d.scrollTop = 0
    document.body.style.overflow = 'hidden'
    return () => {
      d.close()
      document.body.style.overflow = ''
    }
  }, [])
  return (
    <dialog
      ref={el}
      onCancel={close}
      onClick={(e) => {
        if (e.target === el.current) close()
      }}
      className={wide ? 'big' : ''}
    >
      <div className="sheet">
        <header className="modalhead">
          <h2>{title}</h2>
          <button aria-label="Đóng" className="circle" onClick={close}>
            <X size={20} />
          </button>
        </header>
        {children}
      </div>
    </dialog>
  )
}
export default function App() {
  const [teams, setTeams] = useState<Club[]>([]),
    [nav, setNav] = useState<Nav>({ id: '', tab: 'home', mid: '', invite: '' })
  const [ready, setReady] = useState(false),
    [err, setErr] = useState(''),
    [demo, setDemo] = useState('p0')
  const [overlay, setOverlay] = useState<Overlay | null>(null),
    [message, setMessage] = useState(''),
    [busy, setBusy] = useState(false)
  const [prompt, setPrompt] = useState<any>(null),
    [installed, setInstalled] = useState(false),
    [notify, setNotify] = useState(false)
  const [seen, setSeen] = useState<string[]>([])
  const timer = useRef<any>(null),
    seq = useRef(0),
    locked = useRef(false),
    last = useRef<string[] | null>(null)
  function toast(text: string) {
    setMessage(text)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setMessage(''), 3400)
  }
  function open(name: string, props: Any = {}) {
    setOverlay({ name, props })
  }
  function close() {
    setOverlay(null)
  }
  function go(h: string) {
    location.hash = h || '#'
    close()
    setNav(route())
    window.scrollTo(0, 0)
  }
  const alerts = teams.flatMap((t) => t.notices.map((n) => ({ ...n, t }))).sort((a, b) => b.ts - a.ts)
  const unread = alerts.filter((n) => !seen.includes(n.id)).map((n) => n.id)
  function read(id?: string) {
    const ids = alerts.filter((n) => !id || seen.includes(n.id) || n.id === id).map((n) => n.id)
    localStorage.setItem('seen:' + demo, JSON.stringify(ids))
    setSeen(ids)
  }
  async function askNotify() {
    if (notify) {
      setNotify(false)
      localStorage.removeItem('dc_notify')
      return
    }
    if (!('Notification' in window)) {
      toast('Thiết bị này dùng thông báo trong ứng dụng.')
      return
    }
    try {
      const yes = (await Notification.requestPermission()) === 'granted'
      setNotify(yes)
      if (yes) localStorage.setItem('dc_notify', '1')
      else toast('Hãy cho phép thông báo trong cài đặt của trình duyệt.')
    } catch {
      toast('Chưa bật được thông báo hệ thống.')
    }
  }
  function apply(list: Club[]) {
    const notes = list.flatMap((t) => t.notices.map((n) => ({ ...n, t })))
    if (
      last.current &&
      localStorage.getItem('dc_notify') &&
      'Notification' in window &&
      Notification.permission === 'granted' &&
      'serviceWorker' in navigator
    ) {
      const n = notes.find((n) => !last.current?.includes(n.id))
      if (n)
        navigator.serviceWorker
          .getRegistration()
          .then((r) =>
            r?.showNotification(n.t.name, {
              body: n.txt,
              tag: n.id,
              icon: file('icon-192.png'),
              data: { url: base + href(n.t, n.tab, n.match) },
            }),
          )
          .catch(() => {})
    }
    last.current = notes.map((n) => n.id)
    setTeams(list)
    setReady(true)
    setErr('')
  }
  async function refresh() {
    if (locked.current) return
    const current = ++seq.current
    try {
      const res = await fetch(api('/api/state?team=' + enc(route().id)), {
        headers: headers(),
        cache: 'no-store',
      })
      const data = (await res.json()) as Any
      if (!res.ok) throw new Error(data.error)
      if (current === seq.current) apply(data.teams)
    } catch (e) {
      if (current === seq.current) setErr('Chưa tải được dữ liệu đội. Kiểm tra kết nối và thử lại.')
    }
  }
  function changeDemo(v: string) {
    localStorage.setItem('dc_demo', v)
    setDemo(v)
    setSeen(JSON.parse(localStorage.getItem('seen:' + v) || '[]'))
    last.current = null
    close()
    void refresh()
  }
  async function act(t: Club | undefined, b: Any, success = 'Đã lưu thay đổi.'): Promise<string | false> {
    if (locked.current) return false
    locked.current = true
    setBusy(true)
    ++seq.current
    try {
      const res = await fetch(api('/api/state?team=' + enc(route().id)), {
        method: 'POST',
        headers: { ...headers(), 'content-type': 'application/json' },
        body: JSON.stringify({ ...b, id: t?.id, rev: t?.rev, invite: route().invite || t?.invite }),
      })
      const d = (await res.json()) as Any
      if (!res.ok) {
        toast(d.error || 'Thử lại sau.')
        if (res.status === 409) setTimeout(refresh, 30)
        return false
      }
      if (b.action === 'join' && t?.ownDemo) {
        setDemo('own')
        localStorage.setItem('dc_demo', 'own')
        last.current = null
      }
      apply(d.teams)
      if (success) toast(success)
      return d.selected || 'ok'
    } catch {
      toast('Lỗi kết nối. Hãy thử lại.')
      return false
    } finally {
      setBusy(false)
      locked.current = false
    }
  }
  useEffect(() => {
    const onRoute = () => {
      setNav(route())
      close()
      void refresh()
      scrollTo(0, 0)
    }
    if (!localStorage.getItem('dc_demo')) localStorage.setItem('dc_demo', route().id ? 'guest' : 'p0')
    const v = localStorage.getItem('dc_demo') || 'p0'
    setDemo(v)
    setSeen(JSON.parse(localStorage.getItem('seen:' + v) || '[]'))
    setNotify(
      !!localStorage.getItem('dc_notify') && 'Notification' in window && Notification.permission === 'granted',
    )
    const installed = () => setInstalled(true)
    if (window.matchMedia('(display-mode: standalone)').matches || (navigator as any).standalone) installed()
    const save = (e: Event) => {
      e.preventDefault()
      setPrompt(e)
    }
    const jump = (e: MessageEvent) => {
      if (typeof e.data?.url === 'string' && e.origin === location.origin && e.data.url.startsWith(base + '#'))
        go(e.data.url.slice(base.length))
    }
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register(file('sw.js')).catch(() => {})
      navigator.serviceWorker.addEventListener('message', jump)
    }
    window.addEventListener('beforeinstallprompt', save)
    window.addEventListener('appinstalled', installed)
    window.addEventListener('hashchange', onRoute)
    window.addEventListener('focus', refresh)
    onRoute()
    const repeat = setInterval(refresh, 16000)
    return () => {
      clearInterval(repeat)
      window.removeEventListener('hashchange', onRoute)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('beforeinstallprompt', save)
      window.removeEventListener('appinstalled', installed)
      navigator.serviceWorker?.removeEventListener('message', jump)
    }
  }, [])
  const t = teams.find((x) => x.id === nav.id),
    player = t?.me ? me(t) : teams.filter((c) => c.me).map((c) => me(c))[0]
  const props = overlay?.props || {},
    team = teams.find((x) => x.id === (props.tid || t?.id)),
    cur = team?.matches.find((x) => x.id === props.mid)
  const modal = (name: string) => overlay?.name === name
  return (
    <apiCtx.Provider
      value={{
        teams,
        nav,
        demo,
        changeDemo,
        go,
        open,
        close,
        toast,
        act,
        prompt,
        installed,
        unread,
        read,
        busy,
        notify,
        askNotify,
      }}
    >
      <header className="top">
        <div className="bar wrap">
          <button className="brand" onClick={() => go('')} aria-label="Trang chủ Đá Cùng">
            <img src={file('icon-192.png')} alt="" />
            Đá Cùng
          </button>
          <div className="topactions">
            {!installed && (
              <button className="installtop" onClick={() => open('install')}>
                <Download size={17} />
                Cài ứng dụng
              </button>
            )}
            <button className="bell" aria-label="Thông báo" onClick={() => open('notices')}>
              <Bell size={22} />
              {unread.length > 0 && <b>{unread.length}</b>}
            </button>
            <button className="account" onClick={() => open('demo')} aria-label="Tài khoản và đổi vai demo">
              <Avatar p={player} size={38} />
              <ChevronDown size={15} />
            </button>
          </div>
        </div>
      </header>
      {err && (
        <button className="retry" onClick={refresh}>
          {err} <RefreshCw size={17} />
        </button>
      )}
      {err && onPages && (
        <div className="wrap">
          <a className="btn soft wide" href={serviceOrigin + '/' + location.hash}>
            Mở trên máy chủ đội bóng
          </a>
        </div>
      )}
      {!ready ? (
        <main className="wrap loading">
          <LoaderCircle className="spin" /> Đang tải đội bóng…
        </main>
      ) : !nav.id ? (
        <ListPage />
      ) : !t ? (
        <main className="wrap">
          <Empty title="Liên kết mời không còn hiệu lực">
            <p>Hãy nhờ đội trưởng gửi mã QR hoặc đường dẫn mời mới.</p>
            <button className="btn" onClick={() => go('')}>
              Danh sách đội
            </button>
          </Empty>
        </main>
      ) : !t.me ? (
        <Guest t={t} />
      ) : (
        <Team key={t.id + nav.tab + t.me} t={t} />
      )}
      {overlay && (
        <div key={overlay.name + (props.id || '') + (props.mid || '')}>
          {modal('install') && <Install />}
          {modal('demo') && <Demo />}
          {modal('notices') && <Notices alerts={alerts} />}
          {modal('discover') && <Discover />}
          {modal('team') && <ClubForm t={props.create ? undefined : team} />}
          {modal('share') && <ShareSheet {...(props as any)} />}
          {team && (
            <>
              {modal('join') && <ProfileForm t={team} join />}
              {modal('profile') && team.me && <ProfileForm t={team} />}
              {modal('card') && <Card t={team} p={find(team, props.id)} />}
              {modal('manage') && team.me && <Manage t={team} />}
              {modal('review') && find(team, props.id) && <Review t={team} p={find(team, props.id)} />}
              {modal('broadcast') && <Broadcast t={team} />}
              {modal('newmatch') && <MatchForm t={team} m={cur} />}
              {cur && modal('end') && <Finish t={team} m={cur} />}
              {cur && modal('stats') && <StatEdit t={team} m={cur} first={props.id} />}
              {cur && modal('assign') && <Assign t={team} m={cur} index={props.index} />}
              {modal('fee') && <FeeForm t={team} />}
              {modal('entry') && <EntryForm t={team} />}
              {modal('pay') && team.fees.some((f) => feeId(f) === props.month) && (
                <Pay t={team} f={team.fees.find((f) => feeId(f) === props.month)!} id={props.id} />
              )}
            </>
          )}
        </div>
      )}
      {message && (
        <div
          popover="manual"
          role="status"
          className="toast"
          ref={(n) => {
            if (n && n.showPopover && !n.matches(':popover-open')) n.showPopover()
          }}
        >
          {message}
        </div>
      )}
    </apiCtx.Provider>
  )
}
function Cover({ t, small = false }: { t: Club; small?: boolean }) {
  const p = me(t)
  return (
    <div className={'cover' + (small ? ' mini' : '')}>
      {t.cover === 'banmai' ? (
        <div className="teamPhoto">
          <Photo idx={3} />
        </div>
      ) : t.cover ? (
        <img alt="" className="crop" src={api(t.cover)} />
      ) : (
        <div className="pitchArt" />
      )}
      <div className="coverfade" />
      <div className="coverinfo">
        <Logo t={t} size={small ? 56 : 66} />
        <div className="covername">
          <h2>{t.name}</h2>
          {p && (
            <span className="role">
              <ShieldCheck size={15} />
              {roles[p.role]}
            </span>
          )}
        </div>
        <div className="covermeta">
          <span>
            <MapPin />
            {t.area}
          </span>
          <span>
            <CalendarDays />
            Từ {t.founded.slice(0, 4)}
          </span>
          {t.private && (
            <span>
              <Lock />
              Riêng tư
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
function ListPage() {
  const { teams, open, go, installed, demo } = useApp()
  const mine = teams.filter((t) => t.me)
  const upcoming = mine.flatMap((t) => active(t).map((m) => ({ t, m }))).sort((a, b) => byDate(a.m, b.m))[0]
  return (
    <main className="wrap lobby">
      <div className="headrow">
        <h1>Đội bóng của tôi</h1>
        <div className="actions">
          <button
            className="btn white find"
            onClick={() => open('discover')}
            aria-label="Tìm hoặc tham gia đội"
          >
            <Search />
            <span>Tìm đội</span>
          </button>
          <button className="btn" onClick={() => open('team', { create: true })}>
            <Plus />
            Tạo đội
          </button>
        </div>
      </div>
      <div className="lobbyGrid">
        <section className="stack clubs">
          {mine.map((t) => (
            <article key={t.id} className="box teamBox">
              <button className="heroClick" onClick={() => go(href(t))} aria-label={'Mở ' + t.name}>
                <Cover t={t} />
              </button>
              <div className="under">
                <div className="inline">
                  <FacePile list={t.members} />
                  <strong>{t.members.length} thành viên</strong>
                </div>
                <button className="btn soft" onClick={() => go(href(t))}>
                  Vào đội
                </button>
              </div>
            </article>
          ))}
          {!mine.length && (
            <div className="box">
              <Empty title="Bạn chưa tham gia đội nào">
                <p>Tìm một đội công khai hoặc mở đường dẫn mời.</p>
                <button className="btn" onClick={() => open('discover')}>
                  Tìm đội
                </button>
              </Empty>
            </div>
          )}
        </section>
        {upcoming ? (
          <Upcoming t={upcoming.t} m={upcoming.m} />
        ) : (
          <div className="box sideEmpty">
            <CalendarDays size={34} />
            <h3>Chưa có trận sắp tới</h3>
            {mine.some((t) => admin(me(t))) && (
              <button
                className="btn soft"
                onClick={() => open('newmatch', { tid: mine.find((t) => admin(me(t)))?.id })}
              >
                Tạo trận đấu
              </button>
            )}
          </div>
        )}
        {!installed && (
          <button onClick={() => open('install')} className="installPromo">
            <span className="appArt">
              <img src={file('icon-192.png')} alt="" />
            </span>
            <span className="grow">
              <strong>Cài Đá Cùng trên điện thoại</strong>
              <span className="caption">Mở nhanh từ màn hình chính trên iOS và Android.</span>
            </span>
            <span className="btn white">
              <Download />
              Cài ứng dụng
            </span>
          </button>
        )}
      </div>
      <div className="demoLine">
        <span>
          <span className="demoDot" /> Bản demo
        </span>
        <button className="textbtn" onClick={() => open('demo')}>
          <ArrowLeftRight size={16} />
          Đổi vai trải nghiệm
        </button>
      </div>
    </main>
  )
}
function Upcoming({ t, m }: { t: Club; m: Match }) {
  const { go } = useApp(),
    ans = m.replies[t.me!],
    joined = participants(m).length
  return (
    <aside className="box upcoming">
      <div className="split">
        <h3>Trận sắp tới</h3>
        <Tag kind={ans ? 'ok' : 'blue'}>
          {ans ? ({ yes: 'Sẽ đi', late: 'Đến muộn', no: 'Vắng' } as Any)[ans] : 'Đang điểm danh'}
        </Tag>
      </div>
      <div className="matchIntro">
        <div className="dateBlock">
          <small>THÁNG {+m.date.slice(5, 7)}</small>
          <b>{m.date.slice(8)}</b>
        </div>
        <div className="grow">
          <h2>{labelMatch(m)}</h2>
          <span className="caption">
            {showDate(m.date).split(',')[0]} · {m.time}
          </span>
        </div>
      </div>
      <div className="updetails">
        <span>
          <MapPin />
          {m.place}
        </span>
        <span>
          <Shirt />
          Sân {m.size} người
        </span>
        <span>
          <Users />
          {joined} cầu thủ tham gia
        </span>
      </div>
      <button className="btn wide" onClick={() => go(href(t, 'match', m.id))}>
        <CalendarCheck />
        {ans ? 'Xem điểm danh' : 'Điểm danh'}
      </button>
    </aside>
  )
}
function Discover() {
  const { teams, go, toast } = useApp()
  const [s, set] = useState('')
  const result = teams.filter(
    (t) => !t.private && cleanSearch(t.name + ' ' + t.area + ' ' + t.short).includes(cleanSearch(s.trim())),
  )
  function visit() {
    try {
      const u = new URL(s)
      if (isTeamLink(u)) {
        go(u.hash)
        return
      }
    } catch {}
    toast('Hãy dán đường dẫn mời của Đá Cùng.')
  }
  return (
    <Modal title="Tìm đội bóng">
      <div className="stack gap">
        <input
          placeholder="Tên đội, khu vực hoặc link mời"
          aria-label="Tìm đội"
          value={s}
          onChange={(e) => set(e.target.value)}
        />
        {s.includes('://') ? (
          <button className="btn" onClick={visit}>
            Mở lời mời
          </button>
        ) : (
          <div>
            {result.map((t) => (
              <Line
                key={t.id}
                icon={<Logo t={t} />}
                sub={t.area + ' · ' + t.count + ' thành viên'}
                onClick={() => go(href(t))}
                end={<span className="textbtn">{t.me ? 'Vào đội' : 'Tham gia'}</span>}
              >
                {t.name}
              </Line>
            ))}
            {!result.length && <p>Không thấy đội công khai phù hợp. Đội riêng tư cần link mời.</p>}
          </div>
        )}
      </div>
    </Modal>
  )
}
function Guest({ t }: { t: Club }) {
  const { open, go, nav, changeDemo } = useApp()
  return (
    <main className="wrap narrow">
      <button className="back" onClick={() => go('')}>
        <ChevronLeft />
        Danh sách đội
      </button>
      <div className="box">
        <Cover t={t} />
        <div className="pad stack">
          <h2>{nav.mid ? 'Tham gia để mở trận đấu' : 'Tham gia ' + t.name}</h2>
          <p>{t.desc || t.area}</p>
          <p>
            {t.count} thành viên · {t.private ? 'Riêng tư' : 'Công khai'}
          </p>
          <button className="btn" onClick={() => open('join')}>
            Tham gia đội
          </button>
          {t.ownDemo && (
            <button className="textbtn" onClick={() => changeDemo('p0')}>
              Xem như đội trưởng demo
            </button>
          )}
        </div>
      </div>
    </main>
  )
}
function Install() {
  const { prompt, toast, installed } = useApp()
  const [ios, set] = useState(
    /iPad|iPhone|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1),
  )
  const [attempted, attempt] = useState(false)
  async function install() {
    try {
      await prompt.prompt()
      await prompt.userChoice
    } catch {
      toast('Vui lòng làm theo hướng dẫn bên dưới.')
    }
    attempt(true)
  }
  return (
    <Modal title="Cài ứng dụng">
      <div className="stack">
        <div className="installHero">
          <img src={file('icon-192.png')} alt="" />
          <h2>Đá Cùng</h2>
          <p>
            {installed ? 'Đã mở dưới dạng ứng dụng.' : 'Thêm vào màn hình chính, mở đội bóng chỉ với một chạm.'}
          </p>
        </div>
        {!installed && (
          <>
            <div className="seg">
              <button className={ios ? 'sel' : ''} onClick={() => set(true)}>
                iPhone · iPad
              </button>
              <button className={!ios ? 'sel' : ''} onClick={() => set(false)}>
                Android
              </button>
            </div>
            {!ios && prompt && !attempted && (
              <button className="btn" onClick={install}>
                <Download />
                Cài đặt ngay
              </button>
            )}
            <div>
              <Line icon={<Globe2 />}>Mở bằng {ios ? 'Safari' : 'Chrome'}</Line>
              <Line icon={ios ? <Share /> : <MoreVertical />}>
                {ios ? 'Nhấn Chia sẻ trong Safari' : 'Nhấn menu ba chấm'}
              </Line>
              <Line
                icon={<Smartphone />}
                sub={
                  ios
                    ? 'Bật Mở dưới dạng ứng dụng web nếu có, rồi chọn Thêm.'
                    : 'Chọn Cài đặt ứng dụng hoặc thêm lối tắt nếu máy hiển thị tùy chọn đó.'
                }
              >
                Chọn Thêm vào màn hình chính
              </Line>
            </div>
            <button className="btn soft" onClick={() => copy(appLink(), toast)}>
              <Copy />
              Sao chép đường dẫn
            </button>
          </>
        )}
      </div>
    </Modal>
  )
}
function Demo() {
  const { changeDemo, teams, go, open, demo, act, close, toast } = useApp()
  const t = teams.find((t) => t.ownDemo)
  const choices = [
    ['p0', 'Hoàng Long', 'Đội trưởng'],
    ['p3', 'Quốc Trung', 'Đội phó'],
    ['p4', 'Đức Việt', 'Quản lý quỹ'],
    ['p1', 'Ngọc Minh', 'Cầu thủ'],
    ['p17', 'Quang Huy', 'Chờ xác nhận'],
    ['guest', 'Khách mới', 'Thử vào đội'],
    ['own', 'Hồ sơ tự tạo', 'Trên thiết bị này'],
  ]
  function pick(v: string) {
    changeDemo(v)
    go(t ? href(t) : '')
  }
  return (
    <Modal title="Trải nghiệm vai trò">
      <div className="stack">
        <p>
          Chỉ đổi vai trong đội mẫu riêng của bạn. Đội bạn tạo hoặc tham gia qua mã mời giữ nguyên quyền trên
          trình duyệt này.
        </p>
        <div>
          {choices.map(([v, n, r]) => (
            <Line
              key={v}
              icon={<Avatar p={t?.members.find((p) => p.id === v) || { name: n }} />}
              sub={
                t?.members.some((p) => p.id === v)
                  ? find(t, v).verified
                    ? roles[find(t, v).role]
                    : 'Chờ xác nhận'
                  : r
              }
              onClick={() => pick(v)}
              end={v === demo ? <CircleCheck className="primary" /> : undefined}
            >
              {t?.members.find((p) => p.id === v)?.name || n}
            </Line>
          ))}
        </div>
        <button className="btn soft" onClick={() => open('install')}>
          <Smartphone />
          Cài Đá Cùng
        </button>
        {t && demo === 'p0' && (
          <button
            className="textbtn danger"
            onClick={async () => {
              if (confirm('Đặt lại FC Ban Mai và xóa thay đổi của đội demo? Các đội tự tạo vẫn được giữ.')) {
                if (await act(t, { action: 'reset' }, 'Đã khôi phục đội mẫu.')) {
                  close()
                  go('')
                }
              }
            }}
          >
            <RotateCcw size={17} />
            Đặt lại đội demo
          </button>
        )}
      </div>
    </Modal>
  )
}
function Notices({ alerts }: { alerts: Any[] }) {
  const { read, unread, go, askNotify, notify, open, nav, teams } = useApp()
  const t = teams.find((t) => t.id === nav.id)
  return (
    <Modal title="Thông báo">
      <div className="stack smallgap">
        <Line
          icon={<Bell />}
          onClick={askNotify}
          sub="Khi ứng dụng đang chạy"
          end={<span className={'toggle ' + (notify ? 'on' : '')} />}
        >
          Báo trên thiết bị
        </Line>
        <div className="split">
          <button className="textbtn" onClick={() => read()}>
            Đã đọc tất cả
          </button>
          {t && admin(me(t)) && (
            <button className="textbtn" onClick={() => open('broadcast')}>
              <Megaphone size={17} />
              Gửi tin
            </button>
          )}
        </div>
        <div>
          {alerts.map((n) => (
            <Line
              key={n.id}
              onClick={() => {
                read(n.id)
                go(href(n.t, n.tab, n.match))
              }}
              icon={<Logo t={n.t} size={36} />}
              end={unread.includes(n.id) ? <span className="newdot" /> : <span />}
              sub={
                n.t.name +
                ' · ' +
                new Date(n.ts).toLocaleString('vi-VN', {
                  day: '2-digit',
                  month: '2-digit',
                  hour: '2-digit',
                  minute: '2-digit',
                })
              }
            >
              {n.txt}
            </Line>
          ))}
          {!alerts.length && <p>Chưa có thông báo mới.</p>}
        </div>
      </div>
    </Modal>
  )
}
function Broadcast({ t }: { t: Club }) {
  const { act, close } = useApp()
  const [msg, set] = useState('')
  return (
    <Modal title="Thông báo cho cả đội">
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (await act(t, { action: 'broadcast', text: msg }, 'Đã thông báo cho đội.')) close()
        }}
      >
        <textarea
          required
          rows={5}
          placeholder="Nhập lời nhắn cho đội…"
          maxLength={350}
          value={msg}
          onChange={(e) => set(e.target.value)}
        />
        <Submit text="Gửi thông báo" />
      </form>
    </Modal>
  )
}
async function copy(text: string, toast: (s: string) => void) {
  try {
    await navigator.clipboard.writeText(text)
    toast('Đã sao chép.')
  } catch {
    window.prompt('Sao chép nội dung bên dưới', text)
  }
}
function ShareSheet({
  title,
  text,
  url,
  teamInvite,
  tid,
}: {
  title: string
  text: string
  url: string
  teamInvite?: boolean
  tid?: string
}) {
  const { toast, teams, act, busy } = useApp()
  const team = teamInvite ? teams.find((t) => t.id === tid) : undefined
  const full = appLink(team ? href(team, 'home', '', !!team.private) : url)
  const msg = text + '\n' + full
  const canvas = useRef<HTMLCanvasElement>(null)
  const [artwork, setArtwork] = useState<{ link: string; png: string; image: string } | null>(null)
  useEffect(() => {
    if (!canvas.current || !team) return
    const sheet = document.createElement('canvas')
    sheet.width = 1000
    sheet.height = 1200
    const pen = sheet.getContext('2d')!
    pen.fillStyle = '#ffffff'
    pen.fillRect(0, 0, 1000, 1200)
    pen.textAlign = 'center'
    pen.fillStyle = '#0869ec'
    pen.font = 'bold 40px system-ui'
    pen.fillText('Đá Cùng', 500, 80)
    pen.fillStyle = '#14213a'
    pen.font = 'bold 60px system-ui'
    pen.fillText(team.name, 500, 175, 908)
    pen.imageSmoothingEnabled = false
    pen.drawImage(canvas.current, 50, 195, 900, 900)
    pen.fillStyle = '#374965'
    pen.font = '40px system-ui'
    pen.fillText('Quét mã để tham gia đội', 500, 1122)
    let active = true,
      objectUrl = ''
    const image = canvas.current.toDataURL('image/png')
    sheet.toBlob((blob) => {
      if (!blob || !active) return
      objectUrl = URL.createObjectURL(blob)
      setArtwork({ link: full, png: objectUrl, image })
    }, 'image/png')
    return () => {
      active = false
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [full, team?.name])
  const ready = artwork?.link === full ? artwork : undefined
  return (
    <Modal title={title}>
      <div className="stack inviteList">
        {team ? (
          <section className="qrPanel">
            <div className="inline">
              <Logo t={team} size={42} />
              <h3>{team.name}</h3>
            </div>
            <div className="qrBox">
              <QRCodeCanvas
                ref={canvas}
                value={full}
                size={900}
                level="M"
                marginSize={4}
                bgColor="#ffffff"
                fgColor="#0a1934"
                title={'Mã QR mời vào ' + team.name}
                style={{ width: '100%', height: 'auto', display: ready ? 'none' : 'block' }}
              />
              {ready && (
                <img
                  src={ready.image}
                  alt={'Quét mã mời vào ' + team.name}
                  style={{ display: 'block', width: '100%' }}
                />
              )}
            </div>
            <p>Mở camera hoặc Zalo để quét mã vào đội.</p>
            <a
              className="textbtn"
              href={ready?.png}
              download={'Da-Cung-' + team.short.replace(/[^a-z0-9_-]/gi, '') + '-QR.png'}
              onClick={() => toast('Bạn cũng có thể nhấn giữ mã QR để lưu ảnh.')}
            >
              <Download size={17} />
              Tải mã QR
            </a>
          </section>
        ) : (
          <div className="softbox preserve">{text}</div>
        )}
        <input value={full} readOnly onFocus={(e) => e.target.select()} aria-label="Liên kết" />
        {typeof navigator.share === 'function' && (
          <button className="btn" onClick={() => navigator.share({ title, text, url: full }).catch(() => {})}>
            <Share2 />
            Chia sẻ qua ứng dụng
          </button>
        )}
        <button className="btn soft" onClick={() => copy(msg, toast)}>
          <Copy />
          Chép tin cho Zalo, Facebook
        </button>
        <button className="textbtn" onClick={() => copy(full, toast)}>
          <Link2 size={18} />
          Chỉ chép liên kết
        </button>
        {team?.private && admin(me(team)) ? (
          <div className="qrNote">
            <p className="caption">Ai có mã này đều có thể vào đội. Hồ sơ mới cần được xác nhận.</p>
            <button
              className="textbtn"
              disabled={busy}
              onClick={async () => {
                if (confirm('Đổi mã mời? Mã QR và liên kết mời cũ sẽ hết hiệu lực với người chưa vào đội.'))
                  await act(team, { action: 'rotateInvite' }, 'Đã đổi mã mời.')
              }}
            >
              <RefreshCw size={15} />
              Đổi mã
            </button>
          </div>
        ) : (
          <p className="caption">
            {team
              ? 'Đội công khai. Hồ sơ mới cần được đội trưởng hoặc đội phó xác nhận.'
              : 'Dán vào nhóm để đồng đội mở trực tiếp trên điện thoại.'}
          </p>
        )}
      </div>
    </Modal>
  )
}
function Upload({
  label,
  path,
  save,
  shape = 'square',
}: {
  label: string
  path: string
  save: (v: string) => void
  shape?: string
}) {
  const { toast } = useApp()
  const [loading, set] = useState(false)
  async function upload(file: File) {
    set(true)
    const url = URL.createObjectURL(file)
    try {
      if (file.size > 18000000) throw Error('Ảnh cần nhỏ hơn 18 MB.')
      const img = new Image()
      img.src = url
      await img.decode()
      const canvas = document.createElement('canvas'),
        ratio = Math.min(1, (shape === 'cover' ? 1700 : 720) / Math.max(img.width, img.height))
      canvas.width = img.width * ratio
      canvas.height = img.height * ratio
      canvas.getContext('2d')!.drawImage(img, 0, 0, canvas.width, canvas.height)
      const encode = (type: string) => new Promise<Blob | null>((done) => canvas.toBlob(done, type, 0.86))
      let blob = await encode('image/webp')
      if (blob?.type !== 'image/webp') blob = await encode('image/jpeg')
      if (!blob || blob.size > 1300000) throw Error('Ảnh quá lớn. Chọn ảnh khác nhỏ hơn.')
      const res = await fetch(api('/api/image'), {
        method: 'POST',
        headers: { ...headers(), 'Content-Type': blob.type },
        body: blob,
      })
      if (!res.ok) throw Error('Không tải được ảnh. Hãy thử lại.')
      save(((await res.json()) as Any).path)
    } catch (e) {
      toast((e as Error).message || 'Không đọc được ảnh.')
    } finally {
      set(false)
      URL.revokeObjectURL(url)
    }
  }
  return (
    <div className={'uploader ' + shape}>
      <label>
        <input
          type="file"
          accept="image/*"
          disabled={loading}
          onChange={(e) => {
            if (e.target.files?.[0]) upload(e.target.files[0])
          }}
        />
        {path.startsWith('/') ? (
          <img className="crop" src={api(path)} alt="" />
        ) : path === 'banmai' ? (
          <Photo idx={3} />
        ) : path === 'sun' ? (
          <Logo t={{ logo: 'sun' }} />
        ) : path.startsWith('portrait') ? (
          <Portrait id={path} />
        ) : null}
        <span>
          {loading ? <LoaderCircle className="spin" /> : <ImagePlus />}
          {loading ? 'Đang tải' : label}
        </span>
      </label>
      {path && (
        <button type="button" className="clear" aria-label={'Bỏ ' + label} onClick={() => save('')}>
          <X size={14} />
        </button>
      )}
    </div>
  )
}
function ClubForm({ t }: { t?: Club }) {
  const { teams, act, close, go, toast } = useApp()
  const [data, set] = useState<Settings>(() =>
      t
        ? (Object.fromEntries(Object.keys(blankClub()).map((k) => [k, t[k as keyof Settings]])) as Settings)
        : blankClub(),
    ),
    [step, next] = useState(false),
    [areas, setAreas] = useState(provinces)
  const starter = teams.find((c) => c.me)
  useEffect(() => {
    const controller = new AbortController()
    fetch('https://provinces.open-api.vn/api/v2/p/', { signal: controller.signal, cache: 'force-cache' })
      .then((x) => x.json())
      .then((a) => {
        if (Array.isArray(a) && a.length > 10)
          setAreas(a.map((x) => String(x.name).replace(/^(Thành phố |Tỉnh )/, '')))
      })
      .catch(() => {})
    return () => controller.abort()
  }, [])
  function attrs(k: keyof Settings) {
    return { value: String(data[k]), onChange: (e: any) => set({ ...data, [k]: e.target.value }) }
  }
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (e.currentTarget.querySelector('.uploader input:disabled')) {
      toast('Chờ ảnh tải xong rồi tiếp tục.')
      return
    }
    if (!t) {
      next(true)
      return
    }
    if (await act(t, { action: 'settings', team: data })) close()
  }
  if (step)
    return (
      <Modal key="captain" title="Hồ sơ đội trưởng">
        <button className="textbtn" onClick={() => next(false)}>
          <ChevronLeft size={18} />
          Thông tin đội
        </button>
        <PlayerFields
          initial={starter ? { ...me(starter), since: period() } : blankProfile()}
          label="Tạo đội bóng"
          onSave={async (player) => {
            const id = await act(undefined, { action: 'create', team: data, player }, 'Đã tạo đội bóng.')
            if (id) go('#' + id + '/home')
          }}
        />
      </Modal>
    )
  return (
    <Modal title={t ? 'Chỉnh sửa đội bóng' : 'Tạo đội bóng'}>
      <form className="form" onSubmit={submit}>
        <div className="uploads">
          <Upload label="Logo" path={data.logo} save={(v) => set((d) => ({ ...d, logo: v }))} />
          <Upload
            label="Ảnh bìa"
            shape="cover"
            path={data.cover}
            save={(v) => set((d) => ({ ...d, cover: v }))}
          />
        </div>
        <Field label="Tên đội bóng">
          <input required maxLength={60} placeholder="Ví dụ FC Ban Mai" {...attrs('name')} />
        </Field>
        <div className="two">
          <Field label="Tên viết tắt">
            <input required placeholder="BM" maxLength={10} {...attrs('short')} />
          </Field>
          <Field label="Ngày thành lập">
            <input required type="date" max={VNdate()} {...attrs('founded')} />
          </Field>
        </div>
        <Field label="Khu vực">
          <select required {...attrs('area')}>
            <option value="">Chọn tỉnh / thành phố</option>
            {Array.from(new Set([...areas, data.area]))
              .filter(Boolean)
              .sort((a, b) => a.localeCompare(b, 'vi'))
              .map((v) => (
                <option key={v}>{v}</option>
              ))}
          </select>
        </Field>
        <Field label="Sân nhà · Tùy chọn">
          <input placeholder="Tên sân và địa chỉ" maxLength={120} {...attrs('stadium')} />
        </Field>
        <Field label="Mô tả">
          <textarea maxLength={600} placeholder="Vài dòng về đội…" {...attrs('desc')} />
        </Field>
        <div className="seg">
          {['Công khai', 'Riêng tư'].map((v, i) => (
            <button
              key={v}
              type="button"
              onClick={() => set({ ...data, private: !!i })}
              className={!!i === data.private ? 'sel' : ''}
            >
              {i ? <Lock size={17} /> : <Globe2 size={17} />} {v}
            </button>
          ))}
        </div>
        <small>
          {data.private
            ? 'Chỉ thành viên và người có link mời mới tìm thấy đội.'
            : 'Có thể tìm và tham gia trong mục Tìm đội.'}
        </small>
        <Submit text={t ? 'Lưu thay đổi' : 'Tiếp tục'} />
      </form>
    </Modal>
  )
}
function PlayerFields({
  initial,
  label,
  onSave,
}: {
  initial: Profile
  label: string
  onSave: (v: Profile) => void
}) {
  const [d, set] = useState<Profile>(initial)
  const { toast } = useApp()
  function field(k: keyof Profile) {
    return { value: String(d[k] || ''), onChange: (e: any) => set({ ...d, [k]: e.target.value }) }
  }
  function toggle(k: 'main' | 'alt', v: string) {
    const other = k === 'main' ? 'alt' : 'main'
    set({
      ...d,
      [k]: d[k].includes(v) ? d[k].filter((x) => x !== v) : [...d[k], v],
      [other]: d[other].filter((a) => a !== v),
    })
  }
  return (
    <form
      className="form"
      onSubmit={(e) => {
        e.preventDefault()
        if (e.currentTarget.querySelector('.uploader input:disabled')) {
          toast('Chờ ảnh tải xong rồi tiếp tục.')
          return
        }
        if (!d.main.length) {
          toast('Chọn ít nhất một vị trí chính.')
          return
        }
        onSave(d)
      }}
    >
      <div className="uploads">
        <Upload label="Ảnh thẻ" path={d.avatar} save={(v) => set((z) => ({ ...z, avatar: v }))} />
        <div className="stack grow smallgap">
          <Field label="Tên cầu thủ">
            <input required maxLength={45} {...field('name')} placeholder="Ngọc Minh" />
          </Field>
          <Field label="Biệt danh">
            <input required maxLength={28} {...field('nick')} placeholder="Mèo" />
          </Field>
        </div>
      </div>
      <div className="two">
        <Field label="Số áo">
          <input required type="number" inputMode="numeric" min="1" max="99" {...field('no')} />
        </Field>
        <Field label="Năm sinh">
          <input
            required
            type="number"
            inputMode="numeric"
            min="1900"
            max={+VNdate().slice(0, 4)}
            {...field('birth')}
          />
        </Field>
      </div>
      {(['main', 'alt'] as const).map((key, i) => (
        <div key={key}>
          <strong className="label">
            {i ? 'Vị trí phụ' : 'Vị trí chính'} <small>· Chọn nhiều</small>
          </strong>
          <div className="chips">
            {pos.map((v) => (
              <button
                key={v}
                type="button"
                className={d[key].includes(v) ? 'sel' : ''}
                aria-pressed={d[key].includes(v)}
                onClick={() => toggle(key, v)}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      ))}
      <Field label="Tháng vào đội">
        <input required type="month" placeholder="2026-12" max={period()} {...field('since')} />
      </Field>
      <Field label="Điện thoại · Không bắt buộc" helper="Chỉ bạn, đội trưởng và đội phó được xem.">
        <input type="tel" {...field('phone')} placeholder="Số liên lạc" />
      </Field>
      <Submit text={label} />
    </form>
  )
}
function ProfileForm({ t, join = false }: { t: Club; join?: boolean }) {
  const { act, close } = useApp(),
    p = me(t)
  return (
    <Modal title={join ? 'Tham gia ' + t.name : 'Chỉnh sửa hồ sơ'}>
      <p>
        {join ? 'Bạn vào đội ngay sau khi gửi. ' : ''}Đội trưởng hoặc đội phó sẽ xác nhận thông tin
        {join ? '.' : ' mới. Bản đã duyệt được giữ trong khi chờ.'}
      </p>
      <PlayerFields
        initial={join ? blankProfile() : p.pending || p}
        label={join ? 'Vào đội' : 'Gửi để xác nhận'}
        onSave={async (player) => {
          if (
            await act(
              t,
              { action: join ? 'join' : 'profile', player },
              join ? 'Đã vào đội. Hồ sơ đang chờ xác nhận.' : 'Đã gửi thay đổi.',
            )
          )
            close()
        }}
      />
    </Modal>
  )
}
function Details({ p }: { p: Profile }) {
  return (
    <dl>
      {[
        ['Họ tên', p.name],
        ['Biệt danh', p.nick],
        ['Số áo', '#' + p.no],
        ['Năm sinh', p.birth],
        ['Vị trí chính', formatPos(p.main)],
        ['Vị trí phụ', formatPos(p.alt)],
        ['Tham gia', localMonth(p.since)],
        ...(p.phone ? [['Điện thoại', p.phone]] : []),
      ].map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
function Status({ p }: { p: Member }) {
  return (
    <Tag kind={p.verified ? 'ok' : 'amber'}>
      {p.verified ? 'Đã xác nhận' : p.reason ? 'Cần chỉnh sửa' : 'Chờ xác nhận'}
    </Tag>
  )
}
function Card({ t, p }: { t: Club; p: Member }) {
  const [back, set] = useState(false)
  const { open } = useApp()
  if (!p) return null
  const a = totals(t, p.id),
    stats = [
      ['Trận', a.played],
      ['Bàn thắng', a.goals],
      ['Kiến tạo', a.assists],
      ...(isKeeper(p) ? [['Sạch lưới', a.clean]] : []),
    ]
  return (
    <Modal title="Thẻ cầu thủ">
      <div className="profilewrap">
        <div
          role="button"
          tabIndex={0}
          aria-label="Lật thẻ cầu thủ"
          className={'flip ' + (back ? 'rotated' : '')}
          onClick={() => set(!back)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault()
              set(!back)
            }
          }}
        >
          <div className="flipper">
            <div className="playerfront" aria-hidden={back}>
              {p.avatar.startsWith('portrait') ? (
                <Portrait id={p.avatar} />
              ) : p.avatar ? (
                <img className="crop" alt="" src={api(p.avatar)} />
              ) : (
                <div className="fallbackShirt">
                  <Shirt strokeWidth={1} />
                  <b>{p.no}</b>
                </div>
              )}
              <div className="playerFade" />
              <div className="glint" />
              <div className="cardtop">
                <b>#{p.no}</b>
                <Logo t={t} size={43} />
              </div>
              <div className="cardinfo">
                <strong>
                  {p.nick} <Tick p={p} />
                </strong>
                <span>
                  {p.name} · {formatPos(p.main)}
                </span>
                <div className="statgrid">
                  {stats.map(([k, v]) => (
                    <span key={k}>
                      <b>{v}</b>
                      {k}
                    </span>
                  ))}
                </div>
                <div className="cardBottom">
                  <b>{t.short}</b>
                  <span>{t.name}</span>
                  <RotateCw size={17} />
                </div>
              </div>
            </div>
            <div className="playerback" aria-hidden={!back}>
              <div className="inline">
                <Avatar size={51} p={p} />
                <div>
                  <h3>{p.nick}</h3>
                  <small>{roles[p.role]}</small>
                </div>
              </div>
              <Details p={p} />
              <Status p={p} />
            </div>
          </div>
        </div>
        <button className="textbtn" onClick={() => set(!back)}>
          <RotateCw size={17} />
          {back ? 'Xem mặt trước' : 'Lật thẻ xem hồ sơ'}
        </button>
      </div>
      {admin(me(t)) && !p.verified && p.id !== t.me && (
        <button className="btn wide" onClick={() => open('review', { id: p.id })}>
          Xem thông tin chờ duyệt
        </button>
      )}
      {p.id === t.me && (
        <button className="btn soft wide" onClick={() => open('profile')}>
          Sửa hồ sơ
        </button>
      )}
    </Modal>
  )
}
function Manage({ t }: { t: Club }) {
  const { open } = useApp()
  return (
    <Modal title="Quản lý đội">
      <Line onClick={() => open('team')} icon={<Settings2 />}>
        Thông tin đội bóng
      </Line>
      <Line onClick={() => open('broadcast')} icon={<Megaphone />}>
        Gửi thông báo
      </Line>
      <h3 className="sectiontitle">Xác nhận và phân quyền</h3>
      {[...t.members]
        .sort((a, b) => +a.verified - +b.verified)
        .map((p) => (
          <Line
            key={p.id}
            icon={<Avatar p={p} />}
            sub={roles[p.role]}
            end={<Status p={p} />}
            onClick={() => open('review', { id: p.id })}
          >
            {p.name}
          </Line>
        ))}
    </Modal>
  )
}
function Review({ t, p }: { t: Club; p: Member }) {
  const { open, act } = useApp()
  const [role, set] = useState(p.role)
  async function approve(ok: boolean) {
    let reason = ''
    if (!ok) {
      const s = prompt('Thông tin cần chỉnh sửa?')
      if (s === null) return
      reason = s
    }
    if (
      await act(
        t,
        { action: 'verify', ok, playerId: p.id, reason },
        ok ? 'Đã xác nhận cầu thủ.' : 'Đã yêu cầu cập nhật.',
      )
    )
      open('manage')
  }
  return (
    <Modal title="Thông tin cầu thủ">
      <div className="stack">
        <div className="split">
          <div className="inline">
            <Avatar p={p.pending || p} />
            <b>{p.name}</b>
          </div>
          <Status p={p} />
        </div>
        {p.pending && <p>Thông tin mới gửi</p>}
        <Details p={p.pending || p} />
        {p.pending && (
          <details>
            <summary>So sánh với bản trước</summary>
            <Details p={p} />
          </details>
        )}
        {p.reason && <p>{p.reason}</p>}
        {!p.verified &&
          (t.me === p.id ? (
            <p>Nhờ đội trưởng hoặc một đội phó khác xác nhận hồ sơ của bạn.</p>
          ) : (
            <div className="two">
              <button className="btn soft" onClick={() => approve(false)}>
                Yêu cầu sửa
              </button>
              <button className="btn" onClick={() => approve(true)}>
                Xác nhận
              </button>
            </div>
          ))}
        {me(t).role === 1 && p.role !== 1 && (
          <>
            <Field label="Vai trò trong đội">
              <select value={role} onChange={(e) => set(+e.target.value)}>
                {[0, 2, 3].map((i) => (
                  <option value={i} key={i}>
                    {roles[i]}
                  </option>
                ))}
              </select>
            </Field>
            {role !== p.role && (
              <button
                className="btn"
                onClick={async () => {
                  if (await act(t, { action: 'role', playerId: p.id, role })) open('manage')
                }}
              >
                Lưu vai trò
              </button>
            )}
          </>
        )}
        <button className="textbtn" onClick={() => open('manage')}>
          Danh sách thành viên
        </button>
      </div>
    </Modal>
  )
}
function Team({ t }: { t: Club }) {
  const { nav, go, open } = useApp()
  const p = me(t)
  return (
    <main className="wrap team">
      <div className="teamnav">
        <button className="back" onClick={() => go('')}>
          <ChevronLeft />
          {t.name}
        </button>
        <nav>
          {tabs.map(([id, title, Icon]) => (
            <button className={nav.tab === id ? 'sel' : ''} key={id} onClick={() => go(href(t, id))}>
              <Icon />
              {title}
            </button>
          ))}
        </nav>
        {admin(p) ? (
          <button onClick={() => open('manage')} className="circle white settings" aria-label="Quản lý đội">
            <Settings2 />
          </button>
        ) : (
          <Tag>{roles[p.role]}</Tag>
        )}
      </div>
      {nav.tab === 'match' ? (
        <MatchPage t={t} />
      ) : nav.tab === 'fund' ? (
        <Fund key={nav.mid} t={t} />
      ) : nav.tab === 'me' ? (
        <PersonalView t={t} />
      ) : (
        <Home t={t} />
      )}
    </main>
  )
}
function Home({ t }: { t: Club }) {
  const { open, go } = useApp(),
    manager = admin(me(t)),
    live = active(t)[0],
    pending = t.members.filter((p) => !p.verified)
  return (
    <div className="stack">
      <div className={'homeGrid ' + (!live ? 'noLive' : '')}>
        <article className="box mainTeam">
          <Cover t={t} small />
          <div className="pad stack smallgap">
            {t.desc && <p className="desc">{t.desc}</p>}
            <div className="inline meta">
              <Users size={17} />
              {t.members.length} thành viên <span>·</span> {t.short} <span>·</span>{' '}
              {t.private ? 'Riêng tư' : 'Công khai'}
            </div>
            <div className="actions">
              {(manager || !t.private) && (
                <button
                  className="btn soft"
                  onClick={() =>
                    open('share', {
                      title: 'Mời vào đội',
                      tid: t.id,
                      teamInvite: true,
                      text: 'Mời bạn tham gia ' + t.name + ' trên Đá Cùng!',
                      url: href(t, 'home', '', true),
                    })
                  }
                >
                  <QrCode />
                  Mời bạn
                </button>
              )}
              {manager && (
                <button className="btn" onClick={() => open('newmatch')}>
                  <Plus />
                  Tạo trận
                </button>
              )}
            </div>
          </div>
        </article>
        {live && <Upcoming t={t} m={live} />}
      </div>
      {manager && pending.length > 0 && (
        <button className="callout" onClick={() => open('manage')}>
          <ClipboardCheck />
          {pending.length} hồ sơ chưa xác nhận
          <ChevronRight />
        </button>
      )}
      <Roster t={t} />
    </div>
  )
}
function Roster({ t }: { t: Club }) {
  const [month, change] = useState(period()),
    [q, set] = useState('')
  const { open } = useApp()
  const players = t.members
    .filter((p) => cleanSearch([p.name, p.nick, p.no, ...p.main, ...p.alt].join(' ')).includes(cleanSearch(q)))
    .map((p) => ({ p, a: totals(t, p.id, month) }))
    .sort((a, b) => b.a.goals - a.a.goals || b.a.assists - a.a.assists)
  return (
    <section className="box pad roster">
      <div className="split">
        <h2>Cầu thủ</h2>
        <div className="inline">
          <input
            aria-label="Thống kê theo tháng"
            type="month"
            max={period()}
            value={month}
            onChange={(e) => change(e.target.value)}
          />
        </div>
      </div>
      <div className="search">
        <Search size={19} />
        <input placeholder="Tìm tên, số áo, vị trí" value={q} onChange={(e) => set(e.target.value)} />
      </div>
      <div className="rosterRow tableheader">
        <span>Thành viên</span>
        <span>Trận</span>
        <span>Bàn</span>
        <span>Kiến tạo</span>
      </div>
      {players.map(({ p, a }) => (
        <button className="rosterRow" key={p.id} onClick={() => open('card', { id: p.id })}>
          <span className="inline">
            <Avatar p={p} />
            <span className="grow">
              <strong>
                {p.name} <Tick p={p} />
              </strong>
              <small>
                #{p.no} · {formatPos(p.main)}
              </small>
            </span>
          </span>
          <span>{a.played}</span>
          <b>{a.goals}</b>
          <span>{a.assists}</span>
        </button>
      ))}
      {!players.length && <p>Không tìm thấy cầu thủ.</p>}
    </section>
  )
}
function PersonalView({ t }: { t: Club }) {
  const { open } = useApp(),
    p = me(t)
  return (
    <div className="regular">
      <div className="headrow">
        <h1>Cá nhân</h1>
        <button className="btn white" onClick={() => open('profile')}>
          <Pencil />
          Chỉnh sửa
        </button>
      </div>
      <div className="cols">
        <div className="stack">
          <button className="box miniProfile" onClick={() => open('card', { id: p.id })}>
            <Avatar p={p} size={108} />
            <h2>
              {p.nick} <Tick p={p} />
            </h2>
            <span>
              {p.name} · #{p.no}
            </span>
            <span className="btn white">
              <RotateCw />
              Xem thẻ cầu thủ
            </span>
          </button>
          <div className="box pad">
            <Line icon={<Bell />} onClick={() => open('notices')}>
              Thông báo
            </Line>
            {t.ownDemo && (
              <Line icon={<ArrowLeftRight />} onClick={() => open('demo')}>
                Đổi vai demo
              </Line>
            )}
            <Line icon={<Smartphone />} onClick={() => open('install')}>
              Cài ứng dụng
            </Line>
          </div>
        </div>
        <div className="box pad stack">
          <div className="split">
            <h3>{roles[p.role]}</h3>
            <Status p={p} />
          </div>
          {p.reason && <p className="softbox">{p.reason}</p>}
          {p.pending && (
            <p className="softbox">Bên dưới là thông tin mới đang chờ duyệt. Thẻ giữ dữ liệu trước khi sửa.</p>
          )}
          <Details p={p.pending || p} />
          <small>Tài khoản thử trên thiết bị này. Chưa kết nối Google.</small>
        </div>
      </div>
    </div>
  )
}
function MatchForm({ t, m }: { t: Club; m?: Match }) {
  const { act, go } = useApp()
  const [s, set] = useState(
    m || { internal: true, opponent: '', place: t.stadium, date: VNdate(1), time: '19:00', size: 7, note: '' },
  )
  function props(k: 'opponent' | 'place' | 'date' | 'time' | 'note') {
    return { value: s[k], onChange: (e: any) => set({ ...s, [k]: e.target.value }) }
  }
  async function submit(e: FormEvent) {
    e.preventDefault()
    const ok = await act(
      t,
      { ...s, action: m ? 'editMatch' : 'newMatch', match: m?.id },
      m ? 'Đã cập nhật trận đấu.' : 'Đã mở điểm danh và thông báo cho đội.',
    )
    if (ok) go(href(t, 'match', m?.id || ok))
  }
  return (
    <Modal title={m ? 'Sửa trận đấu' : 'Tạo trận đấu'}>
      <form className="form" onSubmit={submit}>
        <div className="seg">
          {['Đá nội bộ', 'Đá đối'].map((title, i) => (
            <button
              type="button"
              className={s.internal === !i ? 'sel' : ''}
              onClick={() => set({ ...s, internal: !i })}
              key={i}
            >
              {title}
            </button>
          ))}
        </div>
        {!s.internal && (
          <Field label="Đối thủ">
            <input required placeholder="Tên đội bạn" {...props('opponent')} />
          </Field>
        )}
        <Field label="Sân bóng">
          <input required placeholder="Tên sân, địa chỉ" {...props('place')} />
        </Field>
        <div className="two">
          <Field label="Ngày đá">
            <input type="date" required {...props('date')} />
          </Field>
          <Field label="Giờ đá">
            <input type="time" required {...props('time')} />
          </Field>
        </div>
        <Field label="Số người mỗi bên">
          <select value={s.size} onChange={(e) => set({ ...s, size: +e.target.value })}>
            {[5, 7, 9, 11].map((n) => (
              <option key={n} value={n}>
                Sân {n}
              </option>
            ))}
          </select>
        </Field>
        <Field label="Ghi chú">
          <textarea placeholder="Giờ tập trung, màu áo…" {...props('note')} />
        </Field>
        <Submit text={m ? 'Lưu thay đổi' : 'Mở điểm danh'} />
      </form>
    </Modal>
  )
}
const replyText: Record<string, string> = { yes: 'Tôi đi đá', late: 'Đến muộn', no: 'Vắng', '': 'Chưa trả lời' }
function MatchPage({ t }: { t: Club }) {
  const { nav, go, open, act } = useApp(),
    mgr = admin(me(t)),
    arr = [...active(t), ...t.matches.filter((m) => m.status !== 'open').sort((a, b) => byDate(b, a))]
  const [pinned, pin] = useState('')
  const m = nav.mid ? t.matches.find((x) => x.id === nav.mid) : arr.find((x) => x.id === pinned) || arr[0]
  const [group, filter] = useState('going'),
    [history, setHistory] = useState(false)
  const openMatch = (id: string) => {
    setHistory(false)
    go(href(t, 'match', id))
  }
  const activeId = t.me!,
    myAns = m?.replies[activeId],
    done = m?.status === 'done',
    yes = m ? participants(m) : []
  function share() {
    if (!m) return
    open('share', {
      title: done ? 'Chia sẻ link nhập chỉ số' : 'Gửi link điểm danh',
      url: href(t, 'match', m.id, true),
      text:
        t.name +
        ' · ' +
        labelMatch(m) +
        '\n' +
        fmtDate(m.date) +
        ' lúc ' +
        m.time +
        ' · ' +
        m.place +
        '\n' +
        (done
          ? 'Tỉ số ' + m.score + '. Nhập bàn thắng và kiến tạo của bạn nhé!'
          : 'Mở liên kết để báo đi đá, đến muộn hoặc vắng nhé!'),
    })
  }
  return (
    <div className="regular stack">
      <div className="headrow">
        <h1>Điểm danh</h1>
        {mgr && (
          <button className="btn" onClick={() => open('newmatch')}>
            <Plus />
            Tạo trận
          </button>
        )}
      </div>
      {arr.length > 0 && (
        <button className="picker" onClick={() => setHistory(!history)}>
          <CalendarDays />
          <span>{m ? fmtDate(m.date) + ' · ' + labelMatch(m) : 'Chọn trận khác'}</span>
          <b>{arr.length} trận</b>
          {history ? <ChevronUp /> : <ChevronDown />}
        </button>
      )}
      {history && (
        <div className="box pad matchList">
          {arr.map((x) => (
            <Line
              key={x.id}
              icon={<CalendarDays />}
              end={
                <Tag kind={x.status === 'open' ? 'blue' : ''}>
                  {x.status === 'open' ? 'Đang mở' : x.status === 'done' ? x.score : 'Đã hủy'}
                </Tag>
              }
              sub={fmtDate(x.date) + ' · ' + x.time}
              onClick={() => openMatch(x.id)}
            >
              {labelMatch(x)}
            </Line>
          ))}
        </div>
      )}
      {!m ? (
        <Empty title={nav.mid ? 'Không tìm thấy trận' : 'Chưa có trận đấu'}>
          <p>{mgr ? 'Tạo trận để bắt đầu điểm danh.' : 'Đội trưởng hoặc đội phó sẽ tạo trận.'}</p>
        </Empty>
      ) : (
        <>
          <div className="cols">
            <section className="stack">
              <div className="matchCard">
                <div className="pitchArt" />
                <div className="split">
                  <strong>{showDate(m.date)}</strong>
                  <span className="glass">
                    {done ? 'Kết thúc' : m.status === 'cancel' ? 'Đã hủy' : 'Sân ' + m.size}
                  </span>
                </div>
                <b>{done ? m.score : m.time}</b>
                <h2>{labelMatch(m)}</h2>
                <span className="inline">
                  <MapPin size={17} />
                  {m.place}
                </span>
                {m.note && <small>{m.note}</small>}
              </div>
              {m.status !== 'cancel' && (
                <button className="btn white wide" onClick={share}>
                  <Share2 />
                  {done ? 'Gửi link nhập chỉ số' : 'Chia sẻ link điểm danh'}
                </button>
              )}
              {mgr && m.status === 'open' && (
                <div className="actions evenly">
                  <button className="textbtn" onClick={() => open('newmatch', { mid: m.id })}>
                    <Pencil size={16} />
                    Sửa trận
                  </button>
                  <button
                    className="textbtn danger"
                    onClick={() => {
                      if (confirm('Hủy trận và thông báo cho cả đội?'))
                        act(t, { action: 'cancel', match: m.id }, 'Đã hủy trận.')
                    }}
                  >
                    Hủy trận
                  </button>
                </div>
              )}
            </section>
            {m.status === 'open' ? (
              <section className="box pad stack">
                <h2>{me(t).nick} đi đá được chứ?</h2>
                <div className="responses">
                  {['yes', 'late', 'no'].map((v, i) => (
                    <button
                      key={v}
                      aria-pressed={myAns === v}
                      onClick={() =>
                        act(
                          t,
                          { action: 'reply', match: m.id, playerId: t.me, reply: v },
                          'Đã ghi nhận. Bạn có thể đổi trước khi trận kết thúc.',
                        )
                      }
                      className={'btn ' + (myAns === v ? '' : !myAns && !i ? '' : 'soft')}
                    >
                      {myAns === v ? <Check /> : i === 0 ? <CalendarCheck /> : i === 1 ? <Clock /> : <X />}
                      {replyText[v]}
                    </button>
                  ))}
                </div>
                <p className="caption">
                  {myAns ? 'Đã lưu phản hồi. Chọn lại nếu bạn đổi ý.' : 'Bạn có thể thay đổi câu trả lời.'}
                </p>
                <div className="summary">
                  <span>
                    <b>{yes.length}</b>Tham gia
                  </span>
                  <span>
                    <b>{Object.values(m.replies).filter((x) => x === 'no').length}</b>Vắng
                  </span>
                  <span>
                    <b>{t.members.length - Object.keys(m.replies).length}</b>Chưa rõ
                  </span>
                </div>
              </section>
            ) : done ? (
              <div className="box pad stack">
                <h2>Thành tích sau trận</h2>
                <p>{m.played.length} cầu thủ đã ra sân</p>
                {mgr || m.played.includes(t.me!) ? (
                  <button
                    className="btn wide"
                    onClick={() =>
                      open('stats', { mid: m.id, id: m.played.includes(t.me!) ? t.me : m.played[0] })
                    }
                  >
                    <Pencil />
                    Nhập bàn thắng, kiến tạo
                  </button>
                ) : (
                  <p>Bạn không có tên trong danh sách thực đá.</p>
                )}
              </div>
            ) : (
              <p>Trận này đã hủy.</p>
            )}
          </div>
          {m.status === 'open' && (
            <>
              <Lineup m={m} t={t} />
              <div className="box pad stack smallgap">
                <div className="split">
                  <h2>Danh sách điểm danh</h2>
                  <small>{t.members.length} người</small>
                </div>
                <div className="seg">
                  {[
                    ['going', 'Tham gia'],
                    ['no', 'Vắng'],
                    ['', 'Chưa rõ'],
                  ].map(([k, z]) => (
                    <button key={k} className={group === k ? 'sel' : ''} onClick={() => filter(k)}>
                      {z}
                    </button>
                  ))}
                </div>
                {mgr && <small>Chọn trạng thái bên phải để điểm danh hộ.</small>}
                <div className="memberlist">
                  {t.members
                    .filter((p) => (group === 'going' ? yes.includes(p.id) : (m.replies[p.id] || '') === group))
                    .map((p) => (
                      <Line
                        key={p.id}
                        icon={<Avatar p={p} />}
                        sub={p.main.join(', ')}
                        end={
                          mgr ? (
                            <select
                              aria-label={'Điểm danh ' + p.name}
                              className="fit"
                              value={m.replies[p.id] || ''}
                              onChange={(e) =>
                                act(
                                  t,
                                  { action: 'reply', match: m.id, playerId: p.id, reply: e.target.value },
                                  'Đã cập nhật điểm danh.',
                                )
                              }
                            >
                              {['yes', 'late', 'no', ''].map((x) => (
                                <option key={x} value={x}>
                                  {x === 'yes' ? 'Đi đá' : replyText[x]}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <Tag>{m.replies[p.id] === 'yes' ? 'Đi đá' : replyText[m.replies[p.id] || '']}</Tag>
                          )
                        }
                      >
                        {p.name}
                      </Line>
                    ))}
                </div>
                {mgr && (
                  <button
                    className="btn wide"
                    onClick={() => {
                      pin(m.id)
                      open('end', { mid: m.id })
                    }}
                  >
                    <ClipboardCheck />
                    Kết thúc trận
                  </button>
                )}
              </div>
            </>
          )}
          {done && (
            <>
              <div className="box pad roster">
                <h2>Thống kê trận đấu</h2>
                <div className="rosterRow tableheader">
                  <span>Cầu thủ</span>
                  <span>Bàn</span>
                  <span>Kiến tạo</span>
                  <span>Sạch lưới</span>
                </div>
                {m.played.map((id) => {
                  const p = find(t, id),
                    a = m.stats[id]
                  return (
                    <button
                      className="rosterRow"
                      key={id}
                      onClick={() =>
                        mgr || id === t.me ? open('stats', { mid: m.id, id }) : open('card', { id })
                      }
                    >
                      <span className="inline">
                        <Avatar p={p} />
                        <strong>{p.name}</strong>
                      </span>
                      <b>{a?.goals || 0}</b>
                      <span>{a?.assists || 0}</span>
                      <span>{a?.clean ? '✓' : '–'}</span>
                    </button>
                  )
                })}
              </div>
              {m.slots.length > 0 && <Lineup m={m} t={t} />}
            </>
          )}
        </>
      )}
    </div>
  )
}
function Lineup({ t, m }: { t: Club; m: Match }) {
  const { act, open } = useApp(),
    edit = admin(me(t)) && m.status === 'open',
    pool = participants(m)
  const spare = pool.filter((id) => !m.slots.find((s) => s.player === id))
  const need = m.size * (m.internal ? 2 : 1)
  if (!edit && !m.slots.length)
    return (
      <div className="box pad">
        <h3>Đội hình</h3>
        <p>Đội trưởng và đội phó sẽ chia đội sau khi điểm danh.</p>
      </div>
    )
  return (
    <section className="box pad stack">
      <div className="split">
        <div>
          <h2>{m.internal ? 'Chia hai đội' : 'Xếp đội hình'}</h2>
          <small>
            Sân {m.size} · {pool.length} người nhận lời
          </small>
        </div>
        {edit && (
          <button
            className="btn soft"
            disabled={!pool.length}
            onClick={() => act(t, { action: 'draw', match: m.id }, 'Đã chia ngẫu nhiên theo vị trí.')}
          >
            <Shuffle />
            {m.slots.length ? 'Chia lại' : 'Chia đội'}
          </button>
        )}
      </div>
      {pool.length < need && edit && (
        <p className="softbox">Còn thiếu {need - pool.length} người. Vị trí chưa đủ sẽ để trống.</p>
      )}
      {!m.slots.length ? (
        <p>Ưu tiên vị trí chính, sau đó đến vị trí phụ. Cầu thủ còn lại vào danh sách dự bị.</p>
      ) : (
        <>
          {edit && (
            <p className="caption">
              Chạm vào một áo để thay người hoặc đổi vị trí. Mỗi thay đổi được lưu ngay.
            </p>
          )}
          <div className={'fields ' + (!m.internal ? 'solo' : '')}>
            {(m.internal ? ['A', 'B'] : ['A']).map((s) => (
              <div className="fieldTeam" key={s}>
                <div className="split">
                  <h3>{m.internal ? (s === 'A' ? 'Đội xanh' : 'Đội cam') : t.name}</h3>
                  <span>{formation(m.size).slice(1).join(' – ')}</span>
                </div>
                <div className={'pitch side' + s}>
                  <div className="pitchLines">
                    <i />
                  </div>
                  {[...pos].reverse().map((type, i) => (
                    <div key={type} className="fieldRow">
                      {m.slots.map((slot, index) => {
                        if (slot.side !== s || slot.position !== type) return null
                        const p = find(t, slot.player)
                        return (
                          <button
                            key={index}
                            className="jersey"
                            disabled={!edit && !p}
                            onClick={() =>
                              edit ? open('assign', { mid: m.id, index }) : open('card', { id: p.id })
                            }
                          >
                            <span className={i === 3 ? 'keeper' : ''}>
                              <Shirt fill="currentColor" strokeWidth={1} />
                              <b>{p ? p.no : '+'}</b>
                            </span>
                            <strong>{p ? p.nick : slot.position}</strong>
                          </button>
                        )
                      })}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div>
            <strong>Dự bị · {spare.length}</strong>
            <div className="chips">
              {spare.map((id) => (
                <button key={id} onClick={() => open('card', { id })}>
                  {find(t, id).nick} · #{find(t, id).no}
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </section>
  )
}
function Assign({ t, m, index }: { t: Club; m: Match; index: number }) {
  const { act, close } = useApp(),
    s = m.slots[index]
  if (!s)
    return (
      <Modal title="Đội hình đã đổi">
        <p>Hãy chọn lại vị trí.</p>
      </Modal>
    )
  async function put(id: string) {
    const ids = m.slots.map((z) => z.player),
      prev = ids.indexOf(id)
    if (id && prev >= 0) ids[prev] = ids[index]
    ids[index] = id
    if (await act(t, { action: 'lineup', match: m.id, ids })) close()
  }
  return (
    <Modal title={s.position + ' · Đội ' + s.side}>
      <div className="stack smallgap">
        <p>Chọn người dự bị để thay, hoặc chọn người đang đá để đổi chỗ.</p>
        {s.player && (
          <button className="btn soft" onClick={() => put('')}>
            Đưa {find(t, s.player).nick} ra dự bị
          </button>
        )}
        <div>
          {participants(m)
            .filter((id) => id !== s.player)
            .map((id) => ({ p: find(t, id), slot: m.slots.find((x) => x.player === id) }))
            .sort((a, b) => Number(!!a.slot) - Number(!!b.slot))
            .map(({ p, slot }) => (
              <Line
                key={p.id}
                icon={<Avatar p={p} />}
                sub={p.main.join(', ') + ' · #' + p.no}
                end={<Tag kind={slot ? '' : 'blue'}>{slot ? 'Đội ' + slot.side : 'Dự bị'}</Tag>}
                onClick={() => put(p.id)}
              >
                {p.name}
              </Line>
            ))}
        </div>
      </div>
    </Modal>
  )
}
function Finish({ t, m }: { t: Club; m: Match }) {
  const [played, set] = useState(participants(m)),
    { act, open } = useApp()
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const f = new FormData(e.currentTarget)
    if (
      await act(
        t,
        { action: 'end', match: m.id, played, a: f.get('a'), b: f.get('b') },
        'Đã chốt người thực đá.',
      )
    )
      open('share', {
        title: 'Gửi link nhập chỉ số',
        text:
          labelMatch(m) +
          ' · ' +
          fmtDate(m.date) +
          ' · ' +
          f.get('a') +
          ' – ' +
          f.get('b') +
          '. Nhập bàn thắng và kiến tạo của bạn nhé!',
        url: href(t, 'match', m.id, true),
      })
  }
  return (
    <Modal title="Chốt trận đấu">
      <form className="form" onSubmit={submit}>
        <div className="two">
          {(m.internal ? ['Đội xanh', 'Đội cam'] : [t.name, m.opponent]).map((x, i) => (
            <Field label={x} key={i}>
              <input
                min="0"
                max="99"
                defaultValue="0"
                required
                name={i ? 'b' : 'a'}
                inputMode="numeric"
                type="number"
              />
            </Field>
          ))}
        </div>
        <h3>{played.length} cầu thủ thực đá</h3>
        <small>Kiểm tra cả người vào thay. Chỉ người được chọn mới được cộng trận và nhập chỉ số.</small>
        <div>
          {t.members.map((p) => (
            <label className="line" key={p.id}>
              <Avatar p={p} />
              <span className="grow">
                {p.name}
                <small>
                  #{p.no} · {p.nick}
                </small>
              </span>
              <input
                type="checkbox"
                checked={played.includes(p.id)}
                onChange={() =>
                  set(played.includes(p.id) ? played.filter((id) => id !== p.id) : [...played, p.id])
                }
              />
            </label>
          ))}
        </div>
        <Submit text="Kết thúc và lấy link thống kê" />
      </form>
    </Modal>
  )
}
function StatEdit({ t, m, first }: { t: Club; m: Match; first: string }) {
  const [id, set] = useState(first),
    { act, close } = useApp(),
    p = find(t, id),
    s = m.stats[id]
  const keeper = isKeeper(p) || m.slots.some((x) => x.player === id && x.position === pos[0])
  return (
    <Modal title="Thống kê sau trận">
      <form
        key={id}
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          if (
            await act(
              t,
              {
                action: 'stats',
                match: m.id,
                playerId: id,
                goals: data.get('goals'),
                assists: data.get('assists'),
                clean: data.has('clean'),
              },
              'Đã lưu số liệu của ' + p.name,
            )
          )
            close()
        }}
      >
        {admin(me(t)) ? (
          <Field label="Cầu thủ">
            <select value={id} onChange={(e) => set(e.target.value)}>
              {m.played.map((k) => (
                <option value={k} key={k}>
                  {find(t, k).name}
                </option>
              ))}
            </select>
          </Field>
        ) : (
          <h3>{p.name}</h3>
        )}
        <div className="two">
          <Field label="Bàn thắng">
            <input
              name="goals"
              type="number"
              required
              min="0"
              max="99"
              inputMode="numeric"
              defaultValue={s?.goals || 0}
            />
          </Field>
          <Field label="Kiến tạo">
            <input
              name="assists"
              type="number"
              required
              min="0"
              max="99"
              inputMode="numeric"
              defaultValue={s?.assists || 0}
            />
          </Field>
        </div>
        {keeper && (
          <label className="line">
            <input type="checkbox" name="clean" defaultChecked={s?.clean} />
            Giữ sạch lưới
          </label>
        )}
        <small>Nhập tổng số của trận này. Lưu lại sẽ thay thế số trước đó.</small>
        <Submit text="Lưu thống kê" />
      </form>
    </Modal>
  )
}
function Fund({ t }: { t: Club }) {
  const { open, nav } = useApp(),
    can = finance(me(t)),
    [sel, choose] = useState(nav.mid)
  const fees = t.fees,
    f =
      fees.find((f) => feeId(f) === sel) ||
      fees.find((f) => f.people.includes(t.me!) && f.payments[t.me!]?.status !== 'paid') ||
      fees[0]
  const total = (f: Fee) =>
    (f as any).total ?? Object.values(f.payments).filter((x) => x.status === 'paid').length * f.amount
  const balance = t.entries.reduce((v, x) => v + x.value, 0) + fees.reduce((s, f) => s + total(f), 0)
  const state = (id: string) => f?.payments[id]?.status
  const status = (id: string) =>
    state(id) === 'paid' ? 'Đã nhận' : state(id) === 'reported' ? 'Chờ xác nhận' : 'Chưa đóng'
  return (
    <div className="regular stack">
      <div className="headrow">
        <h1>Đóng quỹ</h1>
        {can && (
          <button className="btn" onClick={() => open('fee')}>
            <Plus />
            Tạo kỳ thu
          </button>
        )}
      </div>
      <div className="cols funding">
        <div className="stack">
          <div className="balance">
            <div className="inline">
              <Wallet />
              Số dư quỹ đội
            </div>
            <b>{money(balance)}</b>
            <span>{t.name}</span>
          </div>
          {can && (
            <button className="btn white" onClick={() => open('entry')}>
              <HandCoins />
              Ghi thu, chi
            </button>
          )}
          <div className="box pad journal">
            <h3>Sổ quỹ</h3>
            {!fees.length && !t.entries.length && <p>Chưa có khoản thu chi.</p>}
            {fees.map((z) => (
              <Line
                key={feeId(z)}
                icon={<WalletCards />}
                onClick={() => choose(feeId(z))}
                sub="Tiền đã xác nhận"
                end={<b className="positive">+{money(total(z))}</b>}
              >
                {feeTitle(z)}
              </Line>
            ))}
            {t.entries.map((x) => (
              <Line
                key={x.id}
                sub={fmtDate(x.date)}
                end={
                  <b className={x.value < 0 ? 'danger' : 'positive'}>
                    {x.value > 0 ? '+' : ''}
                    {money(x.value)}
                  </b>
                }
              >
                {x.desc}
              </Line>
            ))}
          </div>
        </div>
        <div className="box pad stack dueBox">
          {!f ? (
            <Empty title="Chưa có kỳ thu">
              <p>{can ? 'Tạo kỳ thu theo tháng hoặc theo trận.' : 'Đội chưa mở kỳ thu.'}</p>
            </Empty>
          ) : (
            <>
              <div className="stack smallgap">
                <h3>Khoản thu</h3>
                <select aria-label="Chọn kỳ thu" value={feeId(f)} onChange={(e) => choose(e.target.value)}>
                  {fees.map((z) => (
                    <option value={feeId(z)} key={feeId(z)}>
                      {feeTitle(z)}
                      {z.people.includes(t.me!) && !z.payments[t.me!] ? ' · Chưa đóng' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <div className="softbox stack smallgap">
                <div className="split">
                  <h2>{money(f.amount)}</h2>
                  {f.people.includes(t.me!) && (
                    <Tag kind={state(t.me!) === 'paid' ? 'ok' : 'amber'}>{status(t.me!)}</Tag>
                  )}
                </div>
                <p>{f.memo}</p>
                <span>
                  Người nhận · <b>{f.receiver}</b>
                </span>
                {f.people.includes(t.me!) ? (
                  <button className="btn wide" onClick={() => open('pay', { id: t.me, month: feeId(f) })}>
                    {state(t.me!) ? 'Xem phiếu của tôi' : 'Đóng quỹ của tôi'}
                  </button>
                ) : (
                  <small>Bạn không thuộc kỳ thu này.</small>
                )}
              </div>
              {can && (
                <div>
                  <h3>
                    Đã thu {total(f) / f.amount}/{f.people.length} người
                  </h3>
                  <p className="caption">Chọn cầu thủ để đối chiếu hoặc ghi nhận tiền mặt.</p>
                  {f.people
                    .slice()
                    .sort((a, b) => Number(state(b) === 'reported') - Number(state(a) === 'reported'))
                    .map((id) => (
                      <Line
                        key={id}
                        icon={<Avatar p={find(t, id)} />}
                        onClick={() => open('pay', { id, month: feeId(f) })}
                        end={
                          <Tag kind={state(id) === 'paid' ? 'ok' : state(id) === 'reported' ? 'amber' : ''}>
                            {status(id)}
                          </Tag>
                        }
                      >
                        {find(t, id).name}
                      </Line>
                    ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
function FeeForm({ t }: { t: Club }) {
  const { act, go } = useApp()
  const [y, m] = period().split('-').map(Number)
  const init = t.fees.some((x) => x.month === period() && (x.kind || 'month') === 'month')
    ? new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 7)
    : period()
  const games = t.matches
    .filter((g) => g.status === 'done' && !t.fees.some((f) => f.match === g.id))
    .sort((a, b) => byDate(b, a))
  const [kind, change] = useState('month'),
    [month, selectMonth] = useState(init),
    [game, selectGame] = useState(games[0]?.id || ''),
    [picked, select] = useState<string[] | null>(null)
  const match = games.find((g) => g.id === game),
    periodKey = kind === 'match' ? match?.date.slice(0, 7) || period() : kind === 'fine' ? period() : month
  const eligible = t.members.filter((p) => {
    if (kind === 'fine') return true
    if (kind === 'match' && !match?.played.includes(p.id)) return false
    return !t.fees.some(
      (f) =>
        f.month === periodKey &&
        (kind === 'match' ? (f.kind || 'month') === 'month' : f.kind === 'match') &&
        f.people.includes(p.id),
    )
  })
  const ids = eligible.map((p) => p.id),
    people = picked ? picked.filter((k) => ids.includes(k)) : kind === 'fine' ? [] : ids
  return (
    <Modal title="Tạo kỳ thu quỹ">
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          const key = await act(
            t,
            {
              ...Object.fromEntries(new FormData(e.currentTarget)),
              action: 'newFee',
              kind,
              month: periodKey,
              match: game,
              people,
            },
            'Đã thông báo cho người cần đóng.',
          )
          if (key) go(href(t, 'fund', key))
        }}
      >
        <div className="seg">
          {[
            ['month', 'Quỹ tháng'],
            ['match', 'Theo trận'],
            ['fine', 'Tiền phạt'],
          ].map(([id, title]) => (
            <button
              type="button"
              className={kind === id ? 'sel' : ''}
              key={id}
              onClick={() => {
                change(id)
                select(null)
              }}
            >
              {title}
            </button>
          ))}
        </div>
        {kind === 'month' && (
          <Field label="Tháng thu">
            <input
              type="month"
              value={month}
              onChange={(e) => {
                selectMonth(e.target.value)
                select(null)
              }}
              required
            />
          </Field>
        )}
        {kind === 'match' && (
          <Field label="Trận đã kết thúc">
            <select
              required
              value={game}
              onChange={(e) => {
                selectGame(e.target.value)
                select(null)
              }}
            >
              {games.map((g) => (
                <option value={g.id} key={g.id}>
                  {fmtDate(g.date)} · {g.time} · {labelMatch(g)}
                </option>
              ))}
              {!games.length && <option value="">Chưa có trận để thu</option>}
            </select>
          </Field>
        )}
        <Field label="Mỗi người đóng (đồng)">
          <input type="number" min="1000" max="100000000" inputMode="numeric" name="amount" required />
        </Field>
        <Field label="Người nhận">
          <input name="receiver" defaultValue={me(t).name} required />
        </Field>
        <Field label="Cách nộp">
          <input placeholder="Tiền mặt hoặc thông tin chuyển khoản" name="bank" />
        </Field>
        <Field label={kind === 'fine' ? 'Lý do phạt' : 'Ghi chú'}>
          <input
            name="memo"
            maxLength={160}
            required={kind === 'fine'}
            placeholder={kind === 'fine' ? 'Ví dụ, đến muộn 20 phút' : 'Mục đích sử dụng, hạn nộp…'}
          />
        </Field>
        <div className="softbox smallgap stack">
          <b>{people.length} người cần đóng</b>
          <small>
            {kind === 'match'
              ? 'Chỉ thu người thực đá chưa thuộc quỹ tháng.'
              : kind === 'month'
                ? 'Bỏ chọn người sẽ đóng theo trận. Người đã có phí trận tháng này được tự loại trừ.'
                : 'Chọn người vi phạm. Lý do chỉ hiển thị với người nộp và người quản lý quỹ.'}
          </small>
          {ids.length ? (
            <details open={kind !== 'month'}>
              <summary>Chọn người đóng</summary>
              <button
                type="button"
                className="textbtn"
                onClick={() => select(people.length === ids.length ? [] : ids)}
              >
                {people.length === ids.length ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
              {eligible.map((p) => (
                <label key={p.id} className="line">
                  <span className="grow">
                    #{p.no} · {p.name}
                  </span>
                  <input
                    type="checkbox"
                    checked={people.includes(p.id)}
                    onChange={() =>
                      select(people.includes(p.id) ? people.filter((k) => k !== p.id) : [...people, p.id])
                    }
                  />
                </label>
              ))}
            </details>
          ) : (
            <small>Không có cầu thủ phù hợp để thu.</small>
          )}
        </div>
        <Submit text="Tạo và thông báo" />
      </form>
    </Modal>
  )
}
function EntryForm({ t }: { t: Club }) {
  const { act, close } = useApp(),
    [expense, set] = useState(true)
  return (
    <Modal title="Ghi sổ quỹ">
      <form
        className="form"
        onSubmit={async (e) => {
          e.preventDefault()
          const data = new FormData(e.currentTarget)
          if (
            await act(t, {
              action: 'entry',
              desc: data.get('desc'),
              value: Number(data.get('amount')) * (expense ? -1 : 1),
            })
          )
            close()
        }}
      >
        <div className="seg">
          {['Khoản chi', 'Thu khác'].map((v, i) => (
            <button type="button" className={expense === !i ? 'sel' : ''} key={v} onClick={() => set(!i)}>
              {v}
            </button>
          ))}
        </div>
        <Field label="Nội dung">
          <input name="desc" required />
        </Field>
        <Field label="Số tiền (đồng)">
          <input type="number" inputMode="numeric" min="1" required name="amount" />
        </Field>
        <small>Các phiếu thu đã tự ghi sổ khi xác nhận, không nhập lại ở đây.</small>
        <Submit text={expense ? 'Ghi khoản chi' : 'Ghi khoản thu'} />
      </form>
    </Modal>
  )
}
function Pay({ t, f, id }: { t: Club; f: Fee; id: string }) {
  const { act, close, toast } = useApp(),
    p = find(t, id),
    s = f.payments[id]
  const text = t.short + ' ' + feeId(f).replaceAll('-', '').slice(0, 7).toUpperCase() + ' AO' + p.no
  async function pay(action: string) {
    if (action === 'approve' && !confirm('Xác nhận đã nhận đủ ' + money(f.amount) + ' của ' + p.name + '?'))
      return
    if (
      await act(
        t,
        { action: 'payment', playerId: id, month: feeId(f), pay: action },
        action === 'report' ? 'Đã báo cho quản lý quỹ.' : 'Đã cập nhật phiếu thu.',
      )
    )
      close()
  }
  return (
    <Modal title={feeTitle(f)}>
      <div className="stack">
        <div className="inline">
          <Avatar p={p} />
          <h3>{p.name}</h3>
        </div>
        <h1>{money(f.amount)}</h1>
        <div className="softbox stack smallgap">
          <b>Người nhận · {f.receiver}</b>
          <span>{f.bank || 'Nộp trực tiếp cho người nhận.'}</span>
          <button className="textbtn" onClick={() => copy(text, toast)}>
            <Copy size={17} />
            {text}
          </button>
        </div>
        {s && (
          <Tag kind={s.status === 'paid' ? 'ok' : 'amber'}>
            {s.status === 'paid' ? 'Đã nhận tiền' : 'Chờ đối chiếu'} ·{' '}
            {new Date(s.at).toLocaleDateString('vi-VN')}
          </Tag>
        )}
        {!s && t.me === id && (
          <button className="btn" onClick={() => pay('report')}>
            Tôi đã nộp tiền
          </button>
        )}
        {s?.status !== 'paid' && finance(me(t)) && (
          <>
            <button className="btn soft" onClick={() => pay('approve')}>
              Xác nhận đã nhận đủ
            </button>
            {s && (
              <button className="textbtn danger" onClick={() => pay('return')}>
                Yêu cầu kiểm tra lại
              </button>
            )}
          </>
        )}
        <small>Ứng dụng chỉ ghi sổ, không thực hiện chuyển tiền. Dùng dữ liệu mẫu để thử.</small>
      </div>
    </Modal>
  )
}
