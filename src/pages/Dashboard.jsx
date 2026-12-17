/** Nosso Mundo — a página inicial do casal. */

import { useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  CoverArt,
  Icon,
  LoveNote,
  ProgressBar,
  SectionTitle,
} from '../components/ui.jsx'
import { Page } from '../components/layout.jsx'
import {
  ActivityDetailSheet,
  EventFormSheet,
  NextMomentCard,
  RoutineOccurrenceSheet,
  SurpriseRevealSheet,
  eventFromActivity,
} from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { navigate } from '../state/router.js'
import { ACTIVITIES } from '../data/activities.js'
import { QUOTES } from '../data/quotes.js'
import { countsForDate, findNextMoment, upcomingMoments } from '../lib/agenda.js'
import {
  WEEKDAY_SHORT,
  cx,
  daysBetween,
  formatLong,
  formatShort,
  nextAnniversary,
  pickBySeed,
  relativeDay,
  todayKey,
  weekDays,
  weekdayOf,
} from '../lib/utils.js'

export default function Dashboard() {
  const { state, derived } = useApp()
  const today = todayKey()

  const [activityOpen, setActivityOpen] = useState(null)
  const [eventForm, setEventForm] = useState(null)
  const [routineItem, setRoutineItem] = useState(null)
  const [surpriseItem, setSurpriseItem] = useState(null)

  const next = useMemo(() => findNextMoment(state), [state])
  const quote = useMemo(() => pickBySeed(QUOTES, today), [today])

  const suggestion = useMemo(() => {
    const preferred = state.profile.preferences?.length
      ? ACTIVITIES.filter((a) => state.profile.preferences.includes(a.category))
      : ACTIVITIES
    return pickBySeed(preferred.length ? preferred : ACTIVITIES, `sugestao-${today}`)
  }, [state.profile.preferences, today])

  const week = useMemo(() => weekDays(today), [today])

  /* Momentos marcados como lembrete, para aparecerem em destaque. */
  const reminders = useMemo(
    () => upcomingMoments(state, 8).filter(({ item }) => item.reminder),
    [state],
  )

  const upcomingDate = useMemo(() => {
    const dates = [
      ...(state.profile.startDate
        ? [{ id: 'start', title: 'Aniversário de namoro', date: state.profile.startDate }]
        : []),
      ...state.profile.importantDates,
    ]
      .map((entry) => ({ ...entry, nextKey: nextAnniversary(entry.date) }))
      .sort((a, b) => daysBetween(today, a.nextKey) - daysBetween(today, b.nextKey))
    return dates[0] || null
  }, [state.profile, today])

  const names = [state.profile.boyfriendName, state.profile.girlfriendName].filter(Boolean)
  const greeting = names.length === 2 ? `${names[0]} & ${names[1]}` : 'casal'

  const openMoment = (item) => {
    if (item.kind === 'routine') setRoutineItem(item)
    else if (item.kind === 'surprise') setSurpriseItem(item)
    else setEventForm(item)
  }

  const monthDone = state.activityLog.filter((log) => log.dateKey.startsWith(today.slice(0, 7))).length

  return (
    <Page>
      {/* Saudação */}
      <header className="pt-4 animate-fade-up">
        <p className="text-[12.5px] font-semibold uppercase tracking-[0.14em] text-ruby/80">
          {formatLong(today)}
        </p>
        <h1 className="mt-1.5 font-display text-[29px] leading-tight text-ink">
          Olá, {greeting}! <span className="inline-block animate-heartbeat">❤️</span>
        </h1>
        {state.profile.phrase && (
          <p className="mt-1.5 text-[13.5px] leading-snug text-ink-soft">{state.profile.phrase}</p>
        )}
      </header>

      {/* Contador de dias */}
      <section className="mt-5 animate-fade-up">
        {derived.daysTogether != null ? (
          <Card className="relative overflow-hidden bg-gradient-to-br from-[#fff3f6] to-blush">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/80 text-ruby">
                <Icon name="HeartHandshake" size={26} />
              </div>
              <div className="min-w-0">
                <p className="font-display text-[26px] leading-none text-ink">
                  {derived.daysTogether.toLocaleString('pt-PT')}
                  <span className="ml-1.5 text-[14px] font-sans font-semibold text-ink-soft">
                    dias juntos
                  </span>
                </p>
                <p className="mt-1 text-[12.5px] text-ink-soft">
                  Desde {formatShort(state.profile.startDate)} de{' '}
                  {state.profile.startDate.slice(0, 4)}
                </p>
              </div>
            </div>
            {upcomingDate && (
              <div className="mt-3.5 flex items-center justify-between gap-2 rounded-2xl bg-white/70 px-3.5 py-2.5">
                <span className="flex min-w-0 items-center gap-2 text-[12.5px] text-ink">
                  <Icon name="Star" size={13} className="shrink-0 text-ruby" />
                  <span className="truncate font-semibold">{upcomingDate.title}</span>
                </span>
                <Badge tone="rose">
                  {daysBetween(today, upcomingDate.nextKey) === 0
                    ? 'É hoje!'
                    : `faltam ${daysBetween(today, upcomingDate.nextKey)} dias`}
                </Badge>
              </div>
            )}
          </Card>
        ) : (
          <Card className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush text-ruby">
              <Icon name="CalendarHeart" size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[14px] font-semibold text-ink">Quando começou tudo?</p>
              <p className="text-[12.5px] text-ink-soft">
                Define a data e passamos a contar os vossos dias.
              </p>
            </div>
            <Button size="sm" variant="soft" onClick={() => navigate('/nos/perfil')}>
              Definir
            </Button>
          </Card>
        )}
      </section>

      {/* Próximo momento */}
      <section className="mt-5 animate-fade-up">
        <NextMomentCard next={next} onOpen={openMoment} />
      </section>

      {/* Ações principais */}
      <section className="mt-4 grid grid-cols-2 gap-3 animate-fade-up">
        <Button size="lg" icon="Sparkles" onClick={() => navigate('/atividades')}>
          Escolher atividade
        </Button>
        <Button
          size="lg"
          variant="outline"
          icon="CalendarPlus"
          onClick={() => setEventForm({ dateKey: today })}
        >
          Planear encontro
        </Button>
      </section>

      {/* Calendário semanal */}
      <section className="mt-6 animate-fade-up">
        <SectionTitle
          title="A nossa semana"
          icon="CalendarRange"
          action={
            <button
              type="button"
              onClick={() => navigate('/agenda')}
              className="press flex items-center gap-1 text-[12.5px] font-semibold text-ruby"
            >
              Ver agenda
              <Icon name="ChevronRight" size={14} />
            </button>
          }
        />
        <div className="grid grid-cols-7 gap-1.5">
          {week.map((key) => {
            const counts = countsForDate(state, key)
            const isToday = key === today
            return (
              <button
                key={key}
                type="button"
                onClick={() => navigate(`/agenda?d=${key}`)}
                className={cx(
                  'press flex flex-col items-center gap-1 rounded-2xl border py-2.5 transition',
                  isToday
                    ? 'border-ruby bg-ruby text-white shadow-[0_8px_20px_-12px_rgba(217,93,120,0.9)]'
                    : 'border-line bg-white text-ink',
                )}
              >
                <span
                  className={cx(
                    'text-[10.5px] font-semibold uppercase',
                    isToday ? 'text-white/80' : 'text-ink-soft/70',
                  )}
                >
                  {WEEKDAY_SHORT[weekdayOf(key)]}
                </span>
                <span className="text-[15px] font-bold leading-none">{Number(key.slice(-2))}</span>
                <span className="flex h-1.5 items-center gap-0.5">
                  {Array.from({ length: Math.min(counts.total, 3) }).map((_, index) => (
                    <span
                      key={index}
                      className={cx(
                        'h-1.5 w-1.5 rounded-full',
                        isToday ? 'bg-white/80' : 'bg-rose',
                      )}
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      </section>

      {/* Lembretes */}
      {reminders.length > 0 && (
        <section className="mt-6 animate-fade-up">
          <SectionTitle title="Não se esqueçam" icon="Bell" />
          <div className="space-y-2">
            {reminders.slice(0, 3).map(({ dateKey, item }) => (
              <button
                key={item.id}
                type="button"
                onClick={() => openMoment(item)}
                className="press card flex w-full items-center gap-3 p-3.5 text-left"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl bg-[#E2EEF9] text-[#2E6FA3]">
                  <Icon name="Bell" size={17} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-ink">
                    {item.title}
                  </span>
                  <span className="block text-[12px] text-ink-soft">
                    {relativeDay(dateKey)} · {item.start}
                  </span>
                </span>
                <Icon name="ChevronRight" size={16} className="shrink-0 text-ink-soft/50" />
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Atividade surpresa do dia */}
      {suggestion && (
        <section className="mt-6 animate-fade-up">
          <SectionTitle title="Atividade surpresa do dia" icon="Wand" />
          <article className="card overflow-hidden p-0">
            <button
              type="button"
              onClick={() => setActivityOpen(suggestion)}
              className="block w-full text-left"
            >
              <CoverArt art={suggestion.art} icon={suggestion.icon} size="md" />
              <div className="p-4">
                <h3 className="font-display text-[18px] leading-snug text-ink">{suggestion.name}</h3>
                <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
                  {suggestion.description}
                </p>
              </div>
            </button>
            <div className="flex gap-2.5 border-t border-line p-3.5">
              <Button
                full
                size="sm"
                icon="CalendarPlus"
                onClick={() => setEventForm(eventFromActivity(suggestion, today))}
              >
                Marcar hoje
              </Button>
              <Button
                size="sm"
                variant="outline"
                icon="Dices"
                onClick={() => navigate('/nos/roleta')}
              >
                Roleta
              </Button>
            </div>
          </article>
        </section>
      )}

      {/* Frase do dia */}
      <section className="mt-6 animate-fade-up">
        <Card className="bg-gradient-to-br from-white to-[#fff4f7] text-center">
          <Icon name="Quote" size={18} className="mx-auto text-rose" />
          <p className="mt-2 font-display text-[17px] italic leading-relaxed text-ink">{quote}</p>
          <p className="mt-2 text-[11.5px] uppercase tracking-[0.14em] text-ink-soft/70">
            Frase do dia
          </p>
        </Card>
      </section>

      {/* Resumo */}
      <section className="mt-6 animate-fade-up">
        <SectionTitle
          title="O nosso resumo"
          subtitle="O que já construíram até aqui."
          icon="ChartNoAxesColumn"
        />
        <div className="grid grid-cols-2 gap-3">
          <StatCard icon="CircleCheckBig" value={derived.momentsDone} label="Momentos concluídos" />
          <StatCard icon="Sparkles" value={derived.activitiesDone} label="Atividades registadas" />
          <StatCard icon="Trophy" value={derived.points} label="Pontos de desafios" />
          <StatCard icon="Images" value={state.memories.length} label="Memórias guardadas" />
        </div>

        <Card className="mt-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-ink">Lista de desejos</p>
              <p className="text-[12.5px] text-ink-soft">
                {derived.bucketDone} de {derived.bucketTotal} realizados
              </p>
            </div>
            <span className="font-display text-[22px] text-ruby">{derived.bucketPercent}%</span>
          </div>
          <ProgressBar className="mt-3" value={derived.bucketPercent / 100} />
          <button
            type="button"
            onClick={() => navigate('/nos/desejos')}
            className="press mt-3 flex w-full items-center justify-center gap-1 text-[12.5px] font-semibold text-ruby"
          >
            Ver a lista completa
            <Icon name="ChevronRight" size={14} />
          </button>
        </Card>

        {monthDone > 0 && (
          <p className="mt-3 text-center text-[12.5px] text-ink-soft">
            Este mês já registaram <strong className="text-ruby">{monthDone}</strong>{' '}
            {monthDone === 1 ? 'atividade' : 'atividades'}. Continuem.
          </p>
        )}
      </section>

      <LoveNote className="mt-7 mb-2">Feito para vocês os dois, mais ninguém.</LoveNote>

      {/* Folhas */}
      <ActivityDetailSheet
        activity={activityOpen}
        open={Boolean(activityOpen)}
        onClose={() => setActivityOpen(null)}
        onSchedule={(activity) => {
          setActivityOpen(null)
          setEventForm(eventFromActivity(activity, today))
        }}
      />
      <EventFormSheet
        open={Boolean(eventForm)}
        initial={eventForm}
        onClose={() => setEventForm(null)}
      />
      <RoutineOccurrenceSheet
        item={routineItem}
        open={Boolean(routineItem)}
        onClose={() => setRoutineItem(null)}
      />
      <SurpriseRevealSheet
        item={surpriseItem}
        open={Boolean(surpriseItem)}
        onClose={() => setSurpriseItem(null)}
      />
    </Page>
  )
}

function StatCard({ icon, value, label }) {
  return (
    <div className="card flex items-center gap-3 p-3.5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-ruby">
        <Icon name={icon} size={18} />
      </span>
      <span className="min-w-0">
        <span className="block font-display text-[20px] leading-none text-ink">{value}</span>
        <span className="mt-1 block text-[11.5px] leading-snug text-ink-soft">{label}</span>
      </span>
    </div>
  )
}
