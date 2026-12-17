/**
 * Camada de persistência.
 *
 * A aplicação nunca fala diretamente com o LocalStorage: fala com este módulo.
 * Isso mantém a porta aberta para, no futuro, ligar dois telemóveis através de
 * Firebase ou Supabase — basta registar um adaptador remoto com o mesmo
 * contrato (ver `registerRemoteAdapter`), sem tocar nos componentes.
 */

export const STORAGE_KEY = 'our-moments:state:v1'
export const STATE_VERSION = 1

const isBrowser = typeof window !== 'undefined'

/* ---------------- Driver local (LocalStorage) ---------------- */

const localDriver = {
  id: 'local',
  read() {
    if (!isBrowser) return null
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch (error) {
      console.warn('[Our Moments] Falha ao ler o armazenamento local.', error)
      return null
    }
  },
  write(state) {
    if (!isBrowser) return { ok: true }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      return { ok: true }
    } catch (error) {
      console.warn('[Our Moments] Falha ao gravar no armazenamento local.', error)
      return { ok: false, error }
    }
  },
  clear() {
    if (isBrowser) window.localStorage.removeItem(STORAGE_KEY)
  },
}

/* ---------------- Adaptador remoto (futuro) ----------------
 * Contrato esperado:
 *   {
 *     id: 'firebase' | 'supabase' | ...,
 *     pull(): Promise<state | null>,
 *     push(state): Promise<void>,
 *     subscribe(onRemoteState): () => void   // devolve função para cancelar
 *   }
 * Enquanto não existir adaptador, tudo funciona 100% offline.
 */

let remoteAdapter = null
const remoteListeners = new Set()

export const registerRemoteAdapter = (adapter) => {
  remoteAdapter = adapter
  return () => {
    remoteAdapter = null
  }
}

export const hasRemoteAdapter = () => Boolean(remoteAdapter)

export const onRemoteState = (listener) => {
  remoteListeners.add(listener)
  return () => remoteListeners.delete(listener)
}

const notifyRemote = (state) => remoteListeners.forEach((fn) => fn(state))

/* ---------------- Migrações ---------------- */

const migrations = {
  // Exemplo para o futuro:
  // 2: (state) => ({ ...state, novoCampo: [] }),
}

const migrate = (state) => {
  let current = { ...state }
  let version = current.version || 1
  while (version < STATE_VERSION) {
    const next = version + 1
    const step = migrations[next]
    current = step ? step(current) : current
    version = next
    current.version = version
  }
  return current
}

/* ---------------- API pública ---------------- */

export const loadState = (fallbackFactory) => {
  const stored = localDriver.read()
  if (!stored || typeof stored !== 'object') {
    const fresh = fallbackFactory()
    localDriver.write(fresh)
    return { state: fresh, firstRun: true }
  }
  const migrated = migrate(stored)
  // Garante que novas chaves introduzidas pela app existem sempre.
  const merged = { ...fallbackFactory(), ...migrated, version: STATE_VERSION }
  return { state: merged, firstRun: false }
}

export const saveState = (state) => {
  const result = localDriver.write(state)
  if (remoteAdapter) {
    Promise.resolve(remoteAdapter.push(state)).catch((error) =>
      console.warn('[Our Moments] Sincronização remota falhou.', error),
    )
  }
  return result
}

export const resetState = () => localDriver.clear()

/** Liga o adaptador remoto (quando existir) e devolve o cancelamento. */
export const startSync = () => {
  if (!remoteAdapter?.subscribe) return () => {}
  return remoteAdapter.subscribe((remoteState) => {
    if (remoteState) notifyRemote(migrate(remoteState))
  })
}

export const buildBackup = (state) => ({
  app: 'Our Moments',
  version: STATE_VERSION,
  exportedAt: new Date().toISOString(),
  state,
})

export const readBackup = (payload) => {
  if (!payload || typeof payload !== 'object') throw new Error('Ficheiro de backup inválido.')
  const state = payload.state && typeof payload.state === 'object' ? payload.state : payload
  if (!state.profile || !Array.isArray(state.events)) {
    throw new Error('Este ficheiro não parece um backup do Our Moments.')
  }
  return migrate(state)
}
