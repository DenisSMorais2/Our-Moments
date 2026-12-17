/** Router mínimo baseado em hash — mantém o botão "voltar" a funcionar na PWA. */

import { useCallback, useEffect, useState } from 'react'

const read = () => {
  const raw = window.location.hash.replace(/^#/, '')
  const [rawPath, rawQuery = ''] = raw.split('?')
  const withSlash = rawPath.startsWith('/') ? rawPath : `/${rawPath}`
  const path = withSlash === '/' ? '/' : withSlash.replace(/\/+$/, '') || '/'
  const query = Object.fromEntries(new URLSearchParams(rawQuery))
  return { path, query }
}

export const navigate = (path, { replace = false } = {}) => {
  if (replace) window.location.replace(`#${path}`)
  else window.location.hash = path
}

export const useRoute = () => {
  const [route, setRoute] = useState(() =>
    typeof window === 'undefined' ? { path: '/', query: {} } : read(),
  )

  useEffect(() => {
    const onChange = () => {
      setRoute(read())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onChange)
    if (!window.location.hash) window.location.replace('#/')
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const matches = useCallback(
    (prefix) => route.path === prefix || route.path.startsWith(`${prefix}/`),
    [route.path],
  )

  return { ...route, segments: route.path.split('/').filter(Boolean), navigate, matches }
}
