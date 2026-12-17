/** Nossa Agenda — rotina semanal, encontros e vista mensal. */

import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Icon,
  IconButton,
  LoveNote,
  SectionTitle,
  SegmentedControl,
} from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import {
  AgendaItemRow,
  EventFormSheet,
  RoutineOccurrenceSheet,
  SurpriseRevealSheet,
} from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { agendaForDate, countsForDate } from '../lib/agenda.js'
import {
  WEEKDAY_SHORT,
  addDays,
  addMonths,
  cx,
  formatLong,
  monthLabel,
  monthMatrix,
  relativeDay,
  startOfWeek,
  todayKey,
  weekDays,
  weekdayOf,
} from '../lib/utils.js'

export default function Agenda({ query }) {
  const { state, actions, notify } = useApp()
  const today = todayKey()

  const [selected, setSelected] = useState(() => query?.d || today)
  const [anchor, setAnchor] = useState(() => query?.d || today)
  const [view, setView] = useState('semana')
  const [eventForm, setEventForm] = useState(null)
  const [routineItem, setRoutineItem] = useState(null)
  const [surpriseItem, setSurpriseItem] = useState(null)

  useEffect(() => {
    if (query?.d) {
      setSelected(query.d)
      setAnchor(query.d)
    }
  }, [query?.d])

  const week = useMemo(() => weekDays(anchor), [anchor])
  const month = useMemo(() => monthMatrix(anchor), [anchor])
  const items = useMemo(() => agendaForDate(state, selected), [state, selected])

  const weekSummary = useMemo(
    () =>
      week.reduce(
        (acc, key) => {
          const counts = countsForDate(state, key)
          return { total: acc.total + counts.total, done: acc.done + counts.done }
        },
        { total: 0, done: 0 },
      ),
    [state, week],
  )

  const openItem = (item) => {
    if (item.kind === 'routine') setRoutineItem(item)
    else if (item.kind === 'surprise') setSurpriseItem(item)
    else setEventForm(item)
  }

  const toggleDone = (item) => {
    if (item.kind === 'routine') {
      actions.setRoutineOverride(item.slotId, item.dateKey, { done: !item.done })
    } else if (item.kind === 'surprise') {
      actions.updateSurprise(item.id, { done: !item.done })
    } else {
      actions.toggleEventDone(item.id)
    }
    notify(item.done ? 'Marcado como por fazer.' : 'Momento concluído ❤')
  }

  const label = monthLabel(anchor)

  const shift = (direction) => {
    if (view === 'semana') {
      const next = addDays(startOfWeek(anchor), direction * 7)
      setAnchor(next)
      setSelected(next)
    } else {
      const next = addMonths(anchor, direction)
      setAnchor(next)
    }
  }

  return (
    <Page>
      <PageHeader
        title="Nossa Agenda"
        subtitle="A vossa rotina da semana e tudo o que marcarem a dois."
        icon="CalendarDays"
        action={
          <IconButton
            icon="Plus"
            label="Novo momento"
            tone="solid"
            size={42}
            onClick={() => setEventForm({ dateKey: selected })}
          />
        }
      />

      <SegmentedControl
        className="mb-4"
        value={view}
        onChange={setView}
        options={[
          { value: 'semana', label: 'Semana' },
          { value: 'mes', label: 'Mês' },
        ]}
      />

      {/* Navegação temporal */}
      <div className="mb-3 flex items-center justify-between">
        <IconButton icon="ChevronLeft" label="Anterior" onClick={() => shift(-1)} size={36} />
        <p className="font-display text-[16px] text-ink">{label}</p>
        <IconButton icon="ChevronRight" label="Seguinte" onClick={() => shift(1)} size={36} />
      </div>

      {view === 'semana' ? (
        <div className="grid grid-cols-7 gap-1.5">
          {week.map((key) => {
            const counts = countsForDate(state, key)
            const active = key === selected
            return (
              <button
                key={key}
                type="button"
                onClick={() => setSelected(key)}
                className={cx(
                  'press flex flex-col items-center gap-1 rounded-2xl border py-2.5 transition',
                  active
                    ? 'border-ruby bg-ruby text-white shadow-[0_8px_20px_-12px_rgba(217,93,120,0.9)]'
                    : key === today
                      ? 'border-rose bg-blush/50 text-ink'
                      : 'border-line bg-white text-ink',
                )}
              >
                <span
                  className={cx(
                    'text-[10.5px] font-semibold uppercase',
                    active ? 'text-white/80' : 'text-ink-soft/70',
                  )}
                >
                  {WEEKDAY_SHORT[weekdayOf(key)]}
                </span>
                <span className="text-[15px] font-bold leading-none">{Number(key.slice(-2))}</span>
                <span className="flex h-1.5 items-center gap-0.5">
                  {Array.from({ length: Math.min(counts.total, 3) }).map((_, index) => (
                    <span
                      key={index}
                      className={cx('h-1.5 w-1.5 rounded-full', active ? 'bg-white/80' : 'bg-rose')}
                    />
                  ))}
                </span>
              </button>
            )
          })}
        </div>
      ) : (
        <Card className="p-3">
          <div className="mb-2 grid grid-cols-7 gap-1">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => (
              <span
                key={day}
                className={cx(
                  'text-center text-[10.5px] font-semibold uppercase text-ink-soft/70',
                  day === 0 && 'text-ruby/70',
                )}
              >
                {WEEKDAY_SHORT[day]}
              </span>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {month.map((key) => {
              const counts = countsForDate(state, key)
              const sameMonth = key.slice(0, 7) === anchor.slice(0, 7)
              const active = key === selected
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelected(key)}
                  className={cx(
                    'press relative flex aspect-square flex-col items-center justify-center rounded-xl text-[13px] font-semibold transition',
                    active
                      ? 'bg-ruby text-white'
                      : key === today
                        ? 'bg-blush text-ruby'
                        : sameMonth
                          ? 'text-ink hover:bg-blush/50'
                          : 'text-ink-soft/35',
                  )}
                >
                  {Number(key.slice(-2))}
                  {counts.total > 0 && (
                    <span
                      className={cx(
                        'absolute bottom-1.5 h-1 w-1 rounded-full',
                        active ? 'bg-white' : 'bg-rose',
                      )}
                    />
                  )}
                </button>
              )
            })}
          </div>
        </Card>
      )}

      {/* Resumo da semana */}
      {view === 'semana' && weekSummary.total > 0 && (
        <p className="mt-3 text-center text-[12.5px] text-ink-soft">
          Esta semana: <strong className="text-ink">{weekSummary.total}</strong> momentos ·{' '}
          <strong className="text-ruby">{weekSummary.done}</strong> já concluídos
        </p>
      )}

      {/* Dia selecionado */}
      <section className="mt-6">
        <SectionTitle
          title={relativeDay(selected)}
          subtitle={formatLong(selected)}
          action={
            <Button
              size="sm"
              variant="soft"
              icon="Plus"
              onClick={() => setEventForm({ dateKey: selected })}
            >
              Adicionar
            </Button>
          }
        />

        {items.length === 0 ? (
          <EmptyState
            icon="CalendarHeart"
            title="Dia livre"
            message="Ainda não há nada marcado para este dia. Um encontro simples também conta."
            action={
              <Button icon="CalendarPlus" onClick={() => setEventForm({ dateKey: selected })}>
                Planear momento
              </Button>
            }
          />
        ) : (
          <div className="space-y-2.5">
            {items.map((item) => (
              <AgendaItemRow
                key={item.id}
                item={item}
                onOpen={openItem}
                onToggleDone={toggleDone}
              />
            ))}
          </div>
        )}
      </section>

      {/* Rotina de referência */}
      <section className="mt-7">
        <SectionTitle
          title="A nossa rotina"
          subtitle="Os blocos que se repetem todas as semanas."
          icon="Repeat"
          action={
            <button
              type="button"
              onClick={() => (window.location.hash = '/nos/perfil')}
              className="press flex items-center gap-1 text-[12.5px] font-semibold text-ruby"
            >
              Editar
              <Icon name="ChevronRight" size={14} />
            </button>
          }
        />
        <div className="space-y-2">
          {[...state.routine]
            .sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7))
            .map((slot) => (
              <div key={slot.id} className="card flex items-center gap-3 p-3.5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-blush text-ruby">
                  <Icon name={slot.icon} size={18} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-ink">{slot.title}</p>
                  <p className="truncate text-[12px] text-ink-soft">{slot.place}</p>
                </div>
                <div className="shrink-0 text-right">
                  <Badge tone="rose">{WEEKDAY_SHORT[slot.weekday]}</Badge>
                  <p className="mt-1 text-[11.5px] text-ink-soft">
                    {slot.allDay ? 'Dia inteiro' : `${slot.start}–${slot.end}`}
                  </p>
                </div>
              </div>
            ))}
        </div>
      </section>

      <LoveNote className="mt-7 mb-2">Um plano escrito é meio encontro feito.</LoveNote>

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
