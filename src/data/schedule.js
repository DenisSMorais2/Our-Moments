/**
 * Rotina semanal do casal.
 *
 * Estes blocos repetem-se todas as semanas e são totalmente editáveis no
 * Perfil do Casal. A agenda combina-os com os encontros pontuais guardados.
 */

export const DEFAULT_ROUTINE = [
  {
    id: 'rt-terca',
    weekday: 2,
    start: '20:00',
    end: '22:00',
    title: 'Buscar no trabalho',
    place: 'Casa da mãe dela',
    description: 'Buscar a namorada no trabalho e passar algum tempo na casa da mãe dela.',
    icon: 'Car',
    tone: 'rose',
  },
  {
    id: 'rt-quinta',
    weekday: 4,
    start: '20:00',
    end: '22:00',
    title: 'Buscar no trabalho',
    place: 'Casa da mãe dela',
    description: 'Buscar a namorada no trabalho e passar algum tempo na casa da mãe dela.',
    icon: 'Car',
    tone: 'rose',
  },
  {
    id: 'rt-sexta',
    weekday: 5,
    start: '20:30',
    end: '23:30',
    title: 'Noite juntos',
    place: 'Casa dela e depois casa dos pais dele',
    description: 'Visitar a namorada na casa dela e depois dormir juntos na casa dos pais do namorado.',
    icon: 'Moon',
    tone: 'ruby',
  },
  {
    id: 'rt-sabado-manha',
    weekday: 6,
    start: '08:00',
    end: '11:00',
    title: 'Acordar juntos',
    place: 'Casa dos pais dele',
    description: 'Manhã sem pressa, acordar juntos até às 11h00.',
    icon: 'Sunrise',
    tone: 'amber',
  },
  {
    id: 'rt-sabado-noite',
    weekday: 6,
    start: '20:00',
    end: '23:00',
    title: 'Visita da noite',
    place: 'Casa dela',
    description: 'Visitar a namorada a partir das 20h00.',
    icon: 'Moon',
    tone: 'rose',
  },
  {
    id: 'rt-domingo',
    weekday: 0,
    start: '09:00',
    end: '22:00',
    title: 'Dia inteiro juntos',
    place: 'Onde vocês quiserem',
    description: 'O dia da semana que é só vosso. Usem-no bem.',
    icon: 'Heart',
    tone: 'ruby',
    allDay: true,
  },
]

export const TONES = {
  rose: { bg: '#FDE9EF', fg: '#C2456A', bar: '#E88CA8' },
  ruby: { bg: '#FBE0E6', fg: '#B23F5E', bar: '#D95D78' },
  amber: { bg: '#FDF0E0', fg: '#A8702A', bar: '#E0A33F' },
  mint: { bg: '#E4F3EF', fg: '#2F7D6B', bar: '#3F8F7E' },
  lilac: { bg: '#EEEBFA', fg: '#5F51A8', bar: '#7A6BC4' },
  sky: { bg: '#E2EEF9', fg: '#2E6FA3', bar: '#4A8BC2' },
}

export const EVENT_TYPES = [
  { id: 'encontro', label: 'Encontro', icon: 'Heart', tone: 'rose' },
  { id: 'atividade', label: 'Atividade', icon: 'Sparkles', tone: 'lilac' },
  { id: 'especial', label: 'Data especial', icon: 'Star', tone: 'amber' },
  { id: 'surpresa', label: 'Surpresa', icon: 'Gift', tone: 'ruby' },
  { id: 'lembrete', label: 'Lembrete', icon: 'Bell', tone: 'sky' },
]

export const getEventType = (id) => EVENT_TYPES.find((t) => t.id === id) || EVENT_TYPES[0]
export const getTone = (tone) => TONES[tone] || TONES.rose
