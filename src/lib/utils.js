/* Utilitários gerais: datas, ids, formatação e pequenos helpers. */

export const uid = (prefix = 'id') =>
  `${prefix}_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`

export const cx = (...parts) => parts.filter(Boolean).join(' ')

/* ---------- Datas (trabalhamos sempre com "YYYY-MM-DD" local) ---------- */

export const toKey = (date) => {
  const d = date instanceof Date ? date : new Date(date)
  const m = `${d.getMonth() + 1}`.padStart(2, '0')
  const day = `${d.getDate()}`.padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export const fromKey = (key) => {
  const [y, m, d] = String(key).split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export const todayKey = () => toKey(new Date())

export const addDays = (key, amount) => {
  const d = fromKey(key)
  d.setDate(d.getDate() + amount)
  return toKey(d)
}

export const addMonths = (key, amount) => {
  const d = fromKey(key)
  d.setMonth(d.getMonth() + amount)
  return toKey(d)
}

/** 0 = Domingo ... 6 = Sábado */
export const weekdayOf = (key) => fromKey(key).getDay()

/** Segunda-feira da semana a que a data pertence. */
export const startOfWeek = (key) => {
  const wd = weekdayOf(key)
  const delta = wd === 0 ? -6 : 1 - wd
  return addDays(key, delta)
}

export const weekDays = (anchorKey) => {
  const start = startOfWeek(anchorKey)
  return Array.from({ length: 7 }, (_, i) => addDays(start, i))
}

export const monthMatrix = (anchorKey) => {
  const d = fromKey(anchorKey)
  const first = toKey(new Date(d.getFullYear(), d.getMonth(), 1))
  const start = startOfWeek(first)
  return Array.from({ length: 42 }, (_, i) => addDays(start, i))
}

export const daysBetween = (fromKeyStr, toKeyStr) => {
  const a = fromKey(fromKeyStr)
  const b = fromKey(toKeyStr)
  a.setHours(12, 0, 0, 0)
  b.setHours(12, 0, 0, 0)
  return Math.round((b - a) / 86400000)
}

export const WEEKDAY_LONG = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
]
export const WEEKDAY_SHORT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb']
export const MONTH_LONG = [
  'janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho',
  'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro',
]

/** "dezembro de 2026" -> "Dezembro de 2026" (só a primeira letra). */
export const sentenceCase = (text) =>
  text ? text.charAt(0).toUpperCase() + text.slice(1) : text

export const monthLabel = (key) => {
  const d = fromKey(key)
  return sentenceCase(`${MONTH_LONG[d.getMonth()]} de ${d.getFullYear()}`)
}

export const formatLong = (key) => {
  const d = fromKey(key)
  return `${WEEKDAY_LONG[d.getDay()]}, ${d.getDate()} de ${MONTH_LONG[d.getMonth()]}`
}

export const formatShort = (key) => {
  const d = fromKey(key)
  return `${d.getDate()} ${MONTH_LONG[d.getMonth()].slice(0, 3)}`
}

export const formatFull = (key) => {
  const d = fromKey(key)
  return `${d.getDate()} de ${MONTH_LONG[d.getMonth()]} de ${d.getFullYear()}`
}

export const relativeDay = (key) => {
  const diff = daysBetween(todayKey(), key)
  if (diff === 0) return 'Hoje'
  if (diff === 1) return 'Amanhã'
  if (diff === -1) return 'Ontem'
  if (diff > 1 && diff < 7) return WEEKDAY_LONG[weekdayOf(key)]
  return formatShort(key)
}

/** Aniversário seguinte de uma data (dia/mês), a partir de hoje. */
export const nextAnniversary = (key) => {
  const d = fromKey(key)
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const candidate = new Date(today.getFullYear(), d.getMonth(), d.getDate())
  if (candidate < today) candidate.setFullYear(candidate.getFullYear() + 1)
  return toKey(candidate)
}

/* ---------- Formatação ---------- */

export const formatCVE = (value) => {
  if (value === 0) return 'Gratuito'
  if (value == null || Number.isNaN(Number(value))) return 'A definir'
  return `${Number(value).toLocaleString('pt-PT')} CVE`
}

export const minutesLabel = (minutes) => {
  if (!minutes) return '—'
  if (minutes < 60) return `${minutes} min`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h}h${`${m}`.padStart(2, '0')}` : `${h}h`
}

export const timeToMinutes = (time) => {
  const [h, m] = String(time || '0:0').split(':').map(Number)
  return (h || 0) * 60 + (m || 0)
}

export const sortByTime = (a, b) => timeToMinutes(a.start) - timeToMinutes(b.start)

/** Escolha determinística baseada numa semente textual (ex.: a data de hoje). */
export const pickBySeed = (list, seed) => {
  if (!list.length) return null
  let hash = 0
  const text = String(seed)
  for (let i = 0; i < text.length; i++) hash = (hash * 31 + text.charCodeAt(i)) >>> 0
  return list[hash % list.length]
}

export const randomItem = (list) => list[Math.floor(Math.random() * list.length)]

export const mapsLink = (query) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`

/** Reduz uma imagem escolhida pelo utilizador antes de a guardar no LocalStorage. */
export const readImageAsDataUrl = (file, maxSize = 1100, quality = 0.76) =>
  new Promise((resolve, reject) => {
    if (!file || !file.type.startsWith('image/')) {
      reject(new Error('Ficheiro inválido'))
      return
    }
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Não foi possível ler a imagem'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('Imagem inválida'))
      img.onload = () => {
        const ratio = Math.min(1, maxSize / Math.max(img.width, img.height))
        const canvas = document.createElement('canvas')
        canvas.width = Math.round(img.width * ratio)
        canvas.height = Math.round(img.height * ratio)
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
        resolve(canvas.toDataURL('image/jpeg', quality))
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
  })

export const downloadJson = (data, filename) => {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

/** Uma surpresa está revelada por decisão do casal ou quando chega o momento escolhido. */
export const isSurpriseRevealed = (surprise) => {
  if (!surprise) return false
  if (surprise.revealed) return true
  if (!surprise.revealAt) return false
  return new Date(surprise.revealAt).getTime() <= Date.now()
}
