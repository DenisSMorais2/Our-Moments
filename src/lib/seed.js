/** Estado inicial da aplicação, incluindo dados de demonstração editáveis. */

import { DEFAULT_ROUTINE } from '../data/schedule.js'
import { BUCKET_SEED } from '../data/bucketlist.js'
import { STATE_VERSION } from './storage.js'
import { addDays, todayKey, uid, weekdayOf } from './utils.js'

/** Próxima ocorrência de um dia da semana (0=Dom ... 6=Sáb), a partir de hoje. */
const nextWeekday = (weekday) => {
  const today = todayKey()
  for (let i = 0; i <= 7; i++) {
    const key = addDays(today, i)
    if (weekdayOf(key) === weekday) return key
  }
  return today
}

export const createInitialState = () => {
  const today = todayKey()

  return {
    version: STATE_VERSION,
    createdAt: new Date().toISOString(),
    onboarded: false,

    profile: {
      boyfriendName: '',
      girlfriendName: '',
      photo: null,
      startDate: null,
      phrase: 'Cada momento juntos merece ser especial.',
      budget: 2000,
      preferences: ['romanticas', 'aventuras'],
      importantDates: [],
      city: 'Mindelo, São Vicente',
    },

    routine: DEFAULT_ROUTINE.map((slot) => ({ ...slot })),

    /** Ajustes pontuais à rotina: chave `${slotId}:${dataKey}`. */
    routineOverrides: {},

    events: [
      {
        id: uid('evt'),
        title: 'Pôr do sol no Monte Verde',
        type: 'encontro',
        dateKey: nextWeekday(6),
        start: '17:30',
        end: '19:30',
        place: 'Monte Verde',
        notes: 'Levar casaco e uma coluna pequena.',
        activityId: 'act-por-do-sol',
        reminder: true,
        done: false,
        demo: true,
        createdAt: new Date().toISOString(),
      },
      {
        id: uid('evt'),
        title: 'Piquenique na Laginha',
        type: 'atividade',
        dateKey: nextWeekday(0),
        start: '10:00',
        end: '13:00',
        place: 'Praia da Laginha',
        notes: 'Comprar fruta no mercado no sábado.',
        activityId: 'act-piquenique',
        reminder: false,
        done: false,
        demo: true,
        createdAt: new Date().toISOString(),
      },
    ],

    favorites: ['act-por-do-sol', 'act-piquenique'],

    /** Registo de atividades realizadas. */
    activityLog: [
      {
        id: uid('log'),
        activityId: 'act-cinema-casa',
        dateKey: addDays(today, -4),
        note: 'Filme escolhido à sorte. Adormecemos os dois no fim.',
        demo: true,
      },
    ],

    challenges: {
      /** Desafios aceites e ainda por concluir (ids do catálogo). */
      active: ['ch-elogios', 'ch-sem-telemovel'],
      /** Histórico: cada conclusão vale pontos. */
      completions: [
        {
          id: uid('cmp'),
          challengeId: 'ch-foto-juntos',
          dateKey: addDays(today, -2),
          points: 10,
          difficulty: 'simples',
          demo: true,
        },
      ],
      unlocked: [],
    },

    albums: [
      { id: 'alb-inicio', name: 'Primeiros momentos', createdAt: new Date().toISOString() },
    ],

    memories: [
      {
        id: uid('mem'),
        title: 'O dia em que tudo começou',
        dateKey: addDays(today, -30),
        text: 'Substituam esta memória pela vossa. Escrevam o que aconteceu, onde foi e o que sentiram — daqui a uns anos vão querer ler isto.',
        photos: [],
        albumId: 'alb-inicio',
        place: 'Mindelo',
        demo: true,
      },
    ],

    bucket: BUCKET_SEED.map((item, index) => ({
      id: `bl_${index}`,
      title: item.title,
      category: item.category,
      priority: item.priority,
      done: false,
      doneDate: null,
      photo: null,
      note: '',
    })),

    surprises: [],

    stats: {
      rouletteAccepted: 0,
      rouletteSpins: 0,
    },

    settings: {
      remindersEnabled: true,
      demoDataPresent: true,
    },
  }
}
