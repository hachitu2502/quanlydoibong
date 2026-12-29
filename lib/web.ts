export const pagesOrigin = 'https://hachitu2502.github.io'
export const serviceOrigin = 'https://da-cung.t-h-ch-1372.chatgpt.site'
export const onPages = typeof window !== 'undefined' && window.location.origin === pagesOrigin
export const base = onPages ? '/quanlydoibong/' : '/'
export const file = (name: string) => base + name
export const api = (path: string) => (onPages ? serviceOrigin : '') + path
export const appLink = (hash = '') => location.origin + base + hash
export const isTeamLink = (u: URL) =>
  [location.origin, pagesOrigin, serviceOrigin].includes(u.origin) &&
  /^#(?:[\da-f-]{36}|demo-[\da-f]{32})\/(home|match)(?:[/?]|$)/.test(u.hash)
