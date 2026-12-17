/**
 * Combina as três fontes da agenda — rotina semanal, encontros guardados e
 * surpresas planeadas — numa única lista ordenada por hora.
 */

import { addDays, isSurpriseRevealed, sortByTime, timeToMinutes, todayKey, weekdayOf } from './utils.js'

export const overrideKey = (slotId, dateKey) => `${slotId}:${dateKey}`

export const routineOccurrences = (routine = [], overrides = {}, dateKey) => {
  const weekday = weekdayOf(dateKey)
  return routine
    .filter((slot) => slot.weekday === weekday)
    .map((slot) => {
      const patch = overrides[overrideKey(slot.id, dateKey)] || {}
      if (patch.removed) return null
      return {
        id: `rt:${slot.id}:${dateKey}`,
        kind: 'routine',
        slotId: slot.id,
        dateKey,
        title: patch.title ?? slot.title,
        place: patch.place ?? slot.place,
        description: slot.description,
        start: patch.start ?? slot.start,
        end: patch.end ?? slot.end,
        icon: slot.icon,
        tone: slot.tone,
        allDay: slot.allDay,
        done: Boolean(patch.done),
        note: patch.note || '',
        activityId: patch.activityId || null,
      }
    })
    .filter(Boolean)
}

export const eventOccurrences = (events = [], dateKey) =>
  events
    .filter((event) => event.dateKey === dateKey)
    .map((event) => ({ ...event, kind: 'event' }))

export const surpriseOccurrences = (surprises = [], dateKey) =>
  surprises
    .filter((s) => s.dateKey === dateKey)
    .map((s) => {
      const open = isSurpriseRevealed(s)
      return {
        id: s.id,
        kind: 'surprise',
        dateKey: s.dateKey,
        title: open ? s.title : 'Surpresa a caminho',
        start: s.start || '20:00',
        end: s.end || '',
        place: open ? s.place : 'Local secreto',
        tone: 'ruby',
        icon: 'Gift',
        done: Boolean(s.done),
        locked: !open,
        surprise: s,
      }
    })

export const agendaForDate = (state, dateKey) =>
  [
    ...routineOccurrences(state.routine, state.routineOverrides, dateKey),
    ...eventOccurrences(state.events, dateKey),
    ...surpriseOccurrences(state.surprises, dateKey),
  ].sort(sortByTime)

export const countsForDate = (state, dateKey) => {
  const items = agendaForDate(state, dateKey)
  return {
    total: items.length,
    done: items.filter((i) => i.done).length,
    hasSpecial: items.some((i) => i.kind !== 'routine'),
  }
}

/**
 * Próximo momento a partir de agora: ignora o que já terminou hoje e o que já
 * está marcado como concluído. Procura até 90 dias à frente.
 */
export const findNextMoment = (state, now = new Date()) => {
  const start = todayKey()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()

  for (let offset = 0; offset < 90; offset++) {
    const dateKey = addDays(start, offset)
    const items = agendaForDate(state, dateKey).filter((item) => {
      if (item.done) return false
      if (offset > 0) return true
      const endMinutes = timeToMinutes(item.end || item.start)
      return endMinutes >= nowMinutes
    })
    if (items.length) return { dateKey, item: items[0], all: items }
  }
  return null
}

export const upcomingMoments = (state, limit = 4, now = new Date()) => {
  const start = todayKey()
  const nowMinutes = now.getHours() * 60 + now.getMinutes()
  const results = []

  for (let offset = 0; offset < 60 && results.length < limit; offset++) {
    const dateKey = addDays(start, offset)
    const items = agendaForDate(state, dateKey).filter((item) => {
      if (item.done) return false
      if (offset > 0) return true
      return timeToMinutes(item.end || item.start) >= nowMinutes
    })
    items.forEach((item) => {
      if (results.length < limit) results.push({ dateKey, item })
    })
  }
  return results
}
