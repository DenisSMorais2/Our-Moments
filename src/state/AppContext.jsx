/**
 * Estado global da aplicação: um único objeto persistido, com ações
 * explícitas. Todos os componentes leem e escrevem através deste contexto.
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { createInitialState } from '../lib/seed.js'
import {
  buildBackup,
  loadState,
  onRemoteState,
  readBackup,
  resetState,
  saveState,
  startSync,
} from '../lib/storage.js'
import { daysBetween, todayKey, uid } from '../lib/utils.js'
import { overrideKey } from '../lib/agenda.js'
import { ACHIEVEMENTS, CHALLENGE_POINTS, levelFor } from '../data/challenges.js'

const AppContext = createContext(null)

export const useApp = () => {
  const context = useContext(AppContext)
  if (!context) throw new Error('useApp tem de ser usado dentro de <AppProvider>.')
  return context
}

export function AppProvider({ children }) {
  const [{ state, firstRun }] = useState(() => loadState(createInitialState))
  const [data, setData] = useState(state)
  const [showOnboarding, setShowOnboarding] = useState(() => firstRun && !state.onboarded)
  const [toasts, setToasts] = useState([])
  const [confirmState, setConfirmState] = useState(null)
  const saveTimer = useRef(null)

  /* ---------------- Persistência ---------------- */

  useEffect(() => {
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      const result = saveState(data)
      if (result && result.ok === false) {
        setToasts((list) => [
          ...list,
          {
            id: uid('toast'),
            tone: 'error',
            message: 'Não foi possível guardar. O armazenamento pode estar cheio.',
          },
        ])
      }
    }, 220)
    return () => clearTimeout(saveTimer.current)
  }, [data])

  /* Preparado para sincronização futura entre dois telemóveis. */
  useEffect(() => {
    const stop = startSync()
    const off = onRemoteState((remote) => setData((current) => ({ ...current, ...remote })))
    return () => {
      stop()
      off()
    }
  }, [])

  /* ---------------- Feedback visual ---------------- */

  const notify = useCallback((message, options = {}) => {
    const id = uid('toast')
    setToasts((list) => [...list, { id, message, ...options }])
    setTimeout(() => setToasts((list) => list.filter((t) => t.id !== id)), options.duration || 2800)
  }, [])

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id))
  }, [])

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        setConfirmState({
          title: 'Confirmar',
          message: '',
          confirmLabel: 'Eliminar',
          cancelLabel: 'Cancelar',
          tone: 'danger',
          ...options,
          resolve,
        })
      }),
    [],
  )

  const closeConfirm = useCallback(
    (result) => {
      setConfirmState((current) => {
        current?.resolve?.(result)
        return null
      })
    },
    [],
  )

  /* ---------------- Ações ---------------- */

  const patch = useCallback((updater) => setData((current) => ({ ...current, ...updater(current) })), [])

  const actions = useMemo(() => {
    const update = (updater) => setData((current) => ({ ...current, ...updater(current) }))

    return {
      /* Perfil */
      updateProfile: (changes) =>
        update((s) => ({ profile: { ...s.profile, ...changes } })),

      completeOnboarding: (profileChanges) =>
        update((s) => ({ profile: { ...s.profile, ...profileChanges }, onboarded: true })),

      skipOnboarding: () => update(() => ({ onboarded: true })),

      addImportantDate: (entry) =>
        update((s) => ({
          profile: {
            ...s.profile,
            importantDates: [
              ...s.profile.importantDates,
              { id: uid('date'), recurring: true, ...entry },
            ],
          },
        })),

      removeImportantDate: (id) =>
        update((s) => ({
          profile: {
            ...s.profile,
            importantDates: s.profile.importantDates.filter((d) => d.id !== id),
          },
        })),

      /* Rotina semanal */
      updateRoutineSlot: (id, changes) =>
        update((s) => ({
          routine: s.routine.map((slot) => (slot.id === id ? { ...slot, ...changes } : slot)),
        })),

      addRoutineSlot: (slot) =>
        update((s) => ({
          routine: [...s.routine, { id: uid('rt'), tone: 'rose', icon: 'Heart', ...slot }],
        })),

      removeRoutineSlot: (id) =>
        update((s) => ({ routine: s.routine.filter((slot) => slot.id !== id) })),

      setRoutineOverride: (slotId, dateKey, changes) =>
        update((s) => {
          const key = overrideKey(slotId, dateKey)
          const next = { ...s.routineOverrides, [key]: { ...(s.routineOverrides[key] || {}), ...changes } }
          return { routineOverrides: next }
        }),

      clearRoutineOverride: (slotId, dateKey) =>
        update((s) => {
          const next = { ...s.routineOverrides }
          delete next[overrideKey(slotId, dateKey)]
          return { routineOverrides: next }
        }),

      /* Encontros e momentos */
      addEvent: (event) => {
        const created = {
          id: uid('evt'),
          type: 'encontro',
          start: '20:00',
          end: '',
          place: '',
          notes: '',
          activityId: null,
          reminder: false,
          done: false,
          createdAt: new Date().toISOString(),
          ...event,
        }
        update((s) => ({ events: [...s.events, created] }))
        return created
      },

      updateEvent: (id, changes) =>
        update((s) => ({
          events: s.events.map((event) => (event.id === id ? { ...event, ...changes } : event)),
        })),

      removeEvent: (id) => update((s) => ({ events: s.events.filter((e) => e.id !== id) })),

      toggleEventDone: (id) =>
        update((s) => ({
          events: s.events.map((event) =>
            event.id === id ? { ...event, done: !event.done } : event,
          ),
        })),

      /* Atividades */
      toggleFavorite: (activityId) =>
        update((s) => ({
          favorites: s.favorites.includes(activityId)
            ? s.favorites.filter((id) => id !== activityId)
            : [...s.favorites, activityId],
        })),

      logActivity: (entry) =>
        update((s) => ({
          activityLog: [
            { id: uid('log'), dateKey: todayKey(), note: '', ...entry },
            ...s.activityLog,
          ],
        })),

      removeActivityLog: (id) =>
        update((s) => ({ activityLog: s.activityLog.filter((l) => l.id !== id) })),

      /* Roleta */
      registerSpin: () =>
        update((s) => ({ stats: { ...s.stats, rouletteSpins: (s.stats.rouletteSpins || 0) + 1 } })),

      registerRouletteAccept: () =>
        update((s) => ({
          stats: { ...s.stats, rouletteAccepted: (s.stats.rouletteAccepted || 0) + 1 },
        })),

      /* Desafios */
      acceptChallenge: (challengeId) =>
        update((s) => ({
          challenges: {
            ...s.challenges,
            active: s.challenges.active.includes(challengeId)
              ? s.challenges.active
              : [...s.challenges.active, challengeId],
          },
        })),

      abandonChallenge: (challengeId) =>
        update((s) => ({
          challenges: {
            ...s.challenges,
            active: s.challenges.active.filter((id) => id !== challengeId),
          },
        })),

      completeChallenge: (challenge) =>
        update((s) => ({
          challenges: {
            ...s.challenges,
            active: s.challenges.active.filter((id) => id !== challenge.id),
            completions: [
              {
                id: uid('cmp'),
                challengeId: challenge.id,
                dateKey: todayKey(),
                difficulty: challenge.difficulty,
                points: CHALLENGE_POINTS[challenge.difficulty] || 10,
              },
              ...s.challenges.completions,
            ],
          },
        })),

      undoCompletion: (completionId) =>
        update((s) => ({
          challenges: {
            ...s.challenges,
            completions: s.challenges.completions.filter((c) => c.id !== completionId),
          },
        })),

      /* Nossa história */
      addMemory: (memory) => {
        const created = {
          id: uid('mem'),
          dateKey: todayKey(),
          title: '',
          text: '',
          photos: [],
          albumId: null,
          place: '',
          ...memory,
        }
        update((s) => ({ memories: [created, ...s.memories] }))
        return created
      },

      updateMemory: (id, changes) =>
        update((s) => ({
          memories: s.memories.map((m) => (m.id === id ? { ...m, ...changes } : m)),
        })),

      removeMemory: (id) => update((s) => ({ memories: s.memories.filter((m) => m.id !== id) })),

      addAlbum: (name) => {
        const album = { id: uid('alb'), name, createdAt: new Date().toISOString() }
        update((s) => ({ albums: [...s.albums, album] }))
        return album
      },

      removeAlbum: (id) =>
        update((s) => ({
          albums: s.albums.filter((a) => a.id !== id),
          memories: s.memories.map((m) => (m.albumId === id ? { ...m, albumId: null } : m)),
        })),

      /* Lista de desejos */
      addBucketItem: (item) =>
        update((s) => ({
          bucket: [
            {
              id: uid('bl'),
              done: false,
              doneDate: null,
              photo: null,
              note: '',
              priority: 'media',
              category: 'romance',
              ...item,
            },
            ...s.bucket,
          ],
        })),

      updateBucketItem: (id, changes) =>
        update((s) => ({
          bucket: s.bucket.map((item) => (item.id === id ? { ...item, ...changes } : item)),
        })),

      toggleBucketItem: (id) =>
        update((s) => ({
          bucket: s.bucket.map((item) =>
            item.id === id
              ? { ...item, done: !item.done, doneDate: item.done ? null : todayKey() }
              : item,
          ),
        })),

      removeBucketItem: (id) =>
        update((s) => ({ bucket: s.bucket.filter((item) => item.id !== id) })),

      /* Surpresas */
      addSurprise: (surprise) => {
        const created = {
          id: uid('spr'),
          createdAt: new Date().toISOString(),
          revealed: false,
          done: false,
          ...surprise,
        }
        update((s) => ({ surprises: [created, ...s.surprises] }))
        return created
      },

      updateSurprise: (id, changes) =>
        update((s) => ({
          surprises: s.surprises.map((item) => (item.id === id ? { ...item, ...changes } : item)),
        })),

      removeSurprise: (id) =>
        update((s) => ({ surprises: s.surprises.filter((item) => item.id !== id) })),

      /* Dados */
      importState: (payload) => {
        const imported = readBackup(payload)
        setData((current) => ({ ...createInitialState(), ...current, ...imported }))
      },

      replaceState: (next) => setData(next),

      clearDemoData: () =>
        update((s) => ({
          events: s.events.filter((e) => !e.demo),
          memories: s.memories.filter((m) => !m.demo),
          activityLog: s.activityLog.filter((l) => !l.demo),
          challenges: {
            ...s.challenges,
            completions: s.challenges.completions.filter((c) => !c.demo),
          },
          settings: { ...s.settings, demoDataPresent: false },
        })),

      resetEverything: () => {
        resetState()
        const fresh = createInitialState()
        setData(fresh)
        setShowOnboarding(true)
      },
    }
  }, [])

  /* ---------------- Dados derivados ---------------- */

  const derived = useMemo(() => {
    const points = data.challenges.completions.reduce((sum, c) => sum + (c.points || 0), 0)
    const level = levelFor(points)
    const bucketDone = data.bucket.filter((b) => b.done).length
    const eventsDone = data.events.filter((e) => e.done).length
    const routineDone = Object.values(data.routineOverrides).filter((o) => o.done).length

    const achievementInput = {
      completedCount: data.challenges.completions.length,
      specialCount: data.challenges.completions.filter((c) => c.difficulty === 'especial').length,
      memories: data.memories.length,
      bucketDone,
      eventsDone: eventsDone + routineDone,
      rouletteAccepted: data.stats?.rouletteAccepted || 0,
    }

    return {
      points,
      level,
      bucketDone,
      bucketTotal: data.bucket.length,
      bucketPercent: data.bucket.length
        ? Math.round((bucketDone / data.bucket.length) * 100)
        : 0,
      eventsDone,
      routineDone,
      momentsDone: eventsDone + routineDone,
      daysTogether: data.profile.startDate
        ? daysBetween(data.profile.startDate, todayKey())
        : null,
      achievements: ACHIEVEMENTS.map((a) => ({ ...a, unlocked: a.test(achievementInput) })),
      unlockedCount: ACHIEVEMENTS.filter((a) => a.test(achievementInput)).length,
      activitiesDone: data.activityLog.length,
    }
  }, [data])

  const value = useMemo(
    () => ({
      state: data,
      actions,
      derived,
      notify,
      toasts,
      dismissToast,
      confirm,
      confirmState,
      closeConfirm,
      showOnboarding: showOnboarding && !data.onboarded,
      closeOnboarding: () => setShowOnboarding(false),
      exportBackup: () => buildBackup(data),
      patch,
    }),
    [
      data,
      actions,
      derived,
      notify,
      toasts,
      dismissToast,
      confirm,
      confirmState,
      closeConfirm,
      showOnboarding,
      patch,
    ],
  )

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}
