/** Componentes de funcionalidade partilhados entre páginas. */

import { useEffect, useMemo, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Chip,
  CoverArt,
  Field,
  Icon,
  IconButton,
  Input,
  LoveNote,
  Select,
  Sheet,
  Textarea,
  Toggle,
} from './ui.jsx'
import { ACTIVITIES, getActivity, getCategory } from '../data/activities.js'
import { EVENT_TYPES, getEventType, getTone } from '../data/schedule.js'
import { useApp } from '../state/AppContext.jsx'
import {
  cx,
  formatCVE,
  formatLong,
  isSurpriseRevealed,
  minutesLabel,
  readImageAsDataUrl,
  relativeDay,
  timeToMinutes,
  todayKey,
} from '../lib/utils.js'

/* ======================= Atividades ======================= */

export function ActivityCard({ activity, onOpen, compact }) {
  const { state, actions, notify } = useApp()
  const category = getCategory(activity.category)
  const favorite = state.favorites.includes(activity.id)

  return (
    <article
      className={cx(
        'card group overflow-hidden transition hover:shadow-lift',
        compact ? '' : 'h-full',
      )}
      style={{ padding: 0 }}
    >
      <button type="button" onClick={() => onOpen(activity)} className="block w-full text-left">
        <div className="relative">
          <CoverArt art={activity.art} icon={activity.icon} size={compact ? 'sm' : 'md'} />
          <span className="absolute left-3 top-3">
            <Badge
              className="bg-white/90 backdrop-blur"
              style={{ color: category.tint }}
              icon={category.icon}
            >
              {category.label}
            </Badge>
          </span>
        </div>
        <div className="p-3.5">
          <h3 className="font-display text-[16px] leading-snug text-ink">{activity.name}</h3>
          <p className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed text-ink-soft">
            {activity.description}
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <Badge icon="Clock">{minutesLabel(activity.duration)}</Badge>
            <Badge icon="Wallet">
              {activity.cost.max === 0
                ? 'Gratuito'
                : `${activity.cost.min}–${activity.cost.max} CVE`}
            </Badge>
          </div>
        </div>
      </button>
      <div className="flex items-center justify-between border-t border-line px-3.5 py-2.5">
        <span className="flex items-center gap-1.5 text-[11.5px] text-ink-soft">
          <Icon name="MapPin" size={12} />
          <span className="line-clamp-1">{activity.place}</span>
        </span>
        <button
          type="button"
          aria-label={favorite ? 'Remover dos favoritos' : 'Marcar como favorita'}
          onClick={() => {
            actions.toggleFavorite(activity.id)
            notify(favorite ? 'Removida dos favoritos.' : 'Guardada nos favoritos.', {
              icon: favorite ? 'HeartOff' : 'Heart',
            })
          }}
          className="press flex h-8 w-8 items-center justify-center rounded-full"
        >
          <Icon
            name="Heart"
            size={17}
            className={cx('transition', favorite ? 'fill-ruby text-ruby' : 'text-ink-soft/50')}
          />
        </button>
      </div>
    </article>
  )
}

export function ActivityDetailSheet({ activity, open, onClose, onSchedule }) {
  const { state, actions, notify } = useApp()
  if (!activity) return null

  const category = getCategory(activity.category)
  const favorite = state.favorites.includes(activity.id)
  const timesDone = state.activityLog.filter((l) => l.activityId === activity.id).length

  const details = [
    { icon: 'Clock', label: 'Duração', value: minutesLabel(activity.duration) },
    {
      icon: 'Wallet',
      label: 'Custo estimado',
      value:
        activity.cost.max === 0
          ? 'Gratuito'
          : `${formatCVE(activity.cost.min)} a ${formatCVE(activity.cost.max)}`,
    },
    { icon: 'MapPin', label: 'Onde', value: activity.place },
    { icon: 'ListChecks', label: 'Preparação', value: activity.prep },
    { icon: 'CalendarDays', label: 'Dia sugerido', value: activity.recommendedDay },
  ]

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={activity.name}
      subtitle={category.label}
      footer={
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            icon={favorite ? 'HeartOff' : 'Heart'}
            onClick={() => {
              actions.toggleFavorite(activity.id)
              notify(favorite ? 'Removida dos favoritos.' : 'Guardada nos favoritos.')
            }}
          >
            {favorite ? 'Guardada' : 'Favorita'}
          </Button>
          <Button full icon="CalendarPlus" onClick={() => onSchedule(activity)}>
            Adicionar à agenda
          </Button>
        </div>
      }
    >
      <div className="overflow-hidden rounded-3xl">
        <CoverArt art={activity.art} icon={activity.icon} size="lg" />
      </div>

      <p className="mt-4 text-[14px] leading-relaxed text-ink">{activity.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        {details.map((detail) => (
          <div key={detail.label} className="card p-3">
            <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft/80">
              <Icon name={detail.icon} size={12} />
              {detail.label}
            </span>
            <span className="mt-1 block text-[13.5px] font-semibold leading-snug text-ink">
              {detail.value}
            </span>
          </div>
        ))}
      </div>

      <p className="mt-3 flex items-start gap-2 rounded-2xl bg-blush/50 p-3 text-[11.5px] leading-relaxed text-ink-soft">
        <Icon name="Info" size={13} className="mt-0.5 shrink-0 text-ruby" />
        Os custos são estimativas para vos ajudar a planear — ajustem ao vosso orçamento.
      </p>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-white p-3.5">
        <div>
          <p className="text-[13px] font-semibold text-ink">Já fizemos isto</p>
          <p className="text-[12px] text-ink-soft">
            {timesDone === 0
              ? 'Ainda não está registado.'
              : `Registado ${timesDone} ${timesDone === 1 ? 'vez' : 'vezes'}.`}
          </p>
        </div>
        <Button
          size="sm"
          variant="soft"
          icon="Check"
          onClick={() => {
            actions.logActivity({ activityId: activity.id })
            notify('Registado. Mais um momento vosso.')
          }}
        >
          Registar
        </Button>
      </div>
    </Sheet>
  )
}

/* ======================= Formulário de momento ======================= */

const addMinutes = (time, minutes) => {
  const total = timeToMinutes(time) + minutes
  const h = Math.floor(total / 60) % 24
  const m = total % 60
  return `${`${h}`.padStart(2, '0')}:${`${m}`.padStart(2, '0')}`
}

export const eventFromActivity = (activity, dateKey) => ({
  title: activity.name,
  type: 'atividade',
  dateKey: dateKey || todayKey(),
  start: '20:00',
  end: addMinutes('20:00', activity.duration),
  place: activity.place,
  notes: '',
  activityId: activity.id,
  reminder: false,
})

export function EventFormSheet({ open, onClose, initial, onSaved }) {
  const { actions, notify, confirm } = useApp()
  const editing = Boolean(initial?.id)
  const [form, setForm] = useState(() => ({ title: '', type: 'encontro', dateKey: todayKey(), start: '20:00', end: '', place: '', notes: '', activityId: null, reminder: false }))

  useEffect(() => {
    if (!open) return
    setForm({
      title: '',
      type: 'encontro',
      dateKey: todayKey(),
      start: '20:00',
      end: '',
      place: '',
      notes: '',
      activityId: null,
      reminder: false,
      ...initial,
    })
  }, [open, initial])

  const set = (key) => (event) => {
    const value = event?.target?.type === 'checkbox' ? event.target.checked : event.target.value
    setForm((current) => ({ ...current, [key]: value }))
  }

  const save = () => {
    const title = form.title.trim()
    if (!title) {
      notify('Dá um nome a este momento.', { tone: 'error', icon: 'PenLine' })
      return
    }
    if (editing) {
      actions.updateEvent(initial.id, { ...form, title })
      notify('Momento atualizado.')
    } else {
      actions.addEvent({ ...form, title })
      notify('Momento marcado na agenda.', { icon: 'CalendarCheck' })
    }
    onSaved?.()
    onClose()
  }

  const remove = async () => {
    const ok = await confirm({
      title: 'Eliminar este momento?',
      message: 'Esta ação não pode ser desfeita.',
      confirmLabel: 'Eliminar',
    })
    if (!ok) return
    actions.removeEvent(initial.id)
    notify('Momento eliminado.')
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar momento' : 'Planear um momento'}
      subtitle={form.dateKey ? formatLong(form.dateKey) : undefined}
      footer={
        <div className="flex gap-2.5">
          {editing && (
            <IconButton icon="Trash2" label="Eliminar" onClick={remove} size={44} tone="ghost" />
          )}
          <Button full icon="Check" onClick={save}>
            {editing ? 'Guardar alterações' : 'Marcar na agenda'}
          </Button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <Field label="O que vão fazer" required>
          <Input
            value={form.title}
            onChange={set('title')}
            placeholder="Jantar na marginal, cinema em casa..."
            autoFocus={!editing}
          />
        </Field>

        <Field label="Tipo de momento">
          <div className="flex flex-wrap gap-2">
            {EVENT_TYPES.map((type) => (
              <Chip
                key={type.id}
                icon={type.icon}
                active={form.type === type.id}
                onClick={() => setForm((c) => ({ ...c, type: type.id }))}
              >
                {type.label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Data">
          <Input type="date" value={form.dateKey} onChange={set('dateKey')} />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Início">
            <Input type="time" value={form.start} onChange={set('start')} />
          </Field>
          <Field label="Fim" hint="Opcional">
            <Input type="time" value={form.end || ''} onChange={set('end')} />
          </Field>
        </div>

        <Field label="Local">
          <Input value={form.place} onChange={set('place')} placeholder="Praia da Laginha, casa..." />
        </Field>

        <Field label="Atividade ligada" hint="Liga este momento à biblioteca de atividades.">
          <Select
            value={form.activityId || ''}
            onChange={(event) =>
              setForm((c) => ({ ...c, activityId: event.target.value || null }))
            }
          >
            <option value="">Sem atividade associada</option>
            {ACTIVITIES.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Notas">
          <Textarea
            rows={3}
            value={form.notes}
            onChange={set('notes')}
            placeholder="O que é preciso levar, combinar ou preparar."
          />
        </Field>

        <div className="card p-3.5">
          <Toggle
            checked={form.reminder}
            onChange={(value) => setForm((c) => ({ ...c, reminder: value }))}
            label="Marcar como lembrete"
            description="Fica destacado na agenda e no início."
          />
        </div>
      </div>
    </Sheet>
  )
}

/* ======================= Linha da agenda ======================= */

export function AgendaItemRow({ item, onOpen, onToggleDone }) {
  const tone = getTone(item.tone || getEventType(item.type).tone)
  const activity = item.activityId ? getActivity(item.activityId) : null
  const kindLabel =
    item.kind === 'routine' ? 'Rotina' : item.kind === 'surprise' ? 'Surpresa' : getEventType(item.type).label

  return (
    <div
      className={cx(
        'card flex items-stretch gap-0 overflow-hidden p-0 transition',
        item.done && 'opacity-60',
      )}
    >
      <span className="w-1.5 shrink-0" style={{ backgroundColor: tone.bar }} />
      <button type="button" onClick={() => onOpen(item)} className="flex min-w-0 flex-1 gap-3 p-3.5 text-left">
        <span
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl"
          style={{ backgroundColor: tone.bg, color: tone.fg }}
        >
          <Icon name={item.locked ? 'Lock' : item.icon || getEventType(item.type).icon} size={19} />
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span
              className={cx(
                'truncate text-[15px] font-semibold text-ink',
                item.done && 'line-through decoration-ink-soft/50',
              )}
            >
              {item.title}
            </span>
            <Badge tone={item.kind === 'routine' ? 'neutral' : 'rose'}>{kindLabel}</Badge>
          </span>
          <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-ink-soft">
            <span className="flex items-center gap-1">
              <Icon name="Clock" size={12} />
              {item.allDay ? 'Dia inteiro' : `${item.start}${item.end ? ` – ${item.end}` : ''}`}
            </span>
            {item.place && (
              <span className="flex min-w-0 items-center gap-1">
                <Icon name="MapPin" size={12} />
                <span className="truncate">{item.place}</span>
              </span>
            )}
          </span>
          {activity && (
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] text-ruby">
              <Icon name="Sparkles" size={11} />
              {activity.name}
            </span>
          )}
          {item.reminder && (
            <span className="mt-1.5 inline-flex items-center gap-1 text-[11.5px] text-[#2E6FA3]">
              <Icon name="Bell" size={11} />
              Lembrete ativo
            </span>
          )}
        </span>
      </button>
      <button
        type="button"
        aria-label={item.done ? 'Marcar como por fazer' : 'Marcar como concluído'}
        onClick={() => onToggleDone(item)}
        className="press flex w-14 shrink-0 items-center justify-center border-l border-line"
      >
        <span
          className={cx(
            'flex h-7 w-7 items-center justify-center rounded-full border-2 transition',
            item.done ? 'border-ruby bg-ruby text-white' : 'border-[#e3d5da] text-transparent',
          )}
        >
          <Icon name="Check" size={14} />
        </span>
      </button>
    </div>
  )
}

/* ======================= Rotina: ajuste pontual ======================= */

export function RoutineOccurrenceSheet({ item, open, onClose }) {
  const { actions, notify, confirm } = useApp()
  const [form, setForm] = useState({ start: '', end: '', note: '' })

  useEffect(() => {
    if (item) setForm({ start: item.start, end: item.end, note: item.note || '' })
  }, [item])

  if (!item) return null

  const save = () => {
    actions.setRoutineOverride(item.slotId, item.dateKey, {
      start: form.start,
      end: form.end,
      note: form.note,
    })
    notify('Rotina ajustada só para este dia.')
    onClose()
  }

  const skip = async () => {
    const ok = await confirm({
      title: 'Saltar este dia?',
      message: 'O bloco desaparece apenas nesta data. A rotina mantém-se nas outras semanas.',
      confirmLabel: 'Saltar',
      icon: 'CalendarX',
    })
    if (!ok) return
    actions.setRoutineOverride(item.slotId, item.dateKey, { removed: true })
    notify('Bloco removido deste dia.')
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={item.title}
      subtitle={`${formatLong(item.dateKey)} · rotina semanal`}
      footer={
        <div className="flex gap-2.5">
          <Button variant="outline" icon="CalendarX" onClick={skip}>
            Saltar
          </Button>
          <Button full icon="Check" onClick={save}>
            Guardar neste dia
          </Button>
        </div>
      }
    >
      <p className="rounded-2xl bg-blush/50 p-3.5 text-[13px] leading-relaxed text-ink">
        {item.description}
      </p>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Field label="Início">
          <Input
            type="time"
            value={form.start}
            onChange={(e) => setForm((c) => ({ ...c, start: e.target.value }))}
          />
        </Field>
        <Field label="Fim">
          <Input
            type="time"
            value={form.end}
            onChange={(e) => setForm((c) => ({ ...c, end: e.target.value }))}
          />
        </Field>
      </div>

      <Field className="mt-3" label="Nota para este dia">
        <Textarea
          rows={3}
          value={form.note}
          onChange={(e) => setForm((c) => ({ ...c, note: e.target.value }))}
          placeholder="Levar o jantar, passar na loja antes..."
        />
      </Field>

      <div className="mt-4 flex items-center justify-between rounded-2xl border border-line bg-white p-3.5">
        <div className="min-w-0">
          <p className="text-[13px] font-semibold text-ink">Já aconteceu</p>
          <p className="text-[12px] text-ink-soft">Marcar este bloco como concluído.</p>
        </div>
        <Button
          size="sm"
          variant={item.done ? 'soft' : 'primary'}
          icon={item.done ? 'RotateCcw' : 'Check'}
          onClick={() => {
            actions.setRoutineOverride(item.slotId, item.dateKey, { done: !item.done })
            notify(item.done ? 'Marcado como por fazer.' : 'Momento concluído ❤')
            onClose()
          }}
        >
          {item.done ? 'Desmarcar' : 'Concluir'}
        </Button>
      </div>

      <LoveNote className="mt-4">A rotina também é um encontro. Só precisa de atenção.</LoveNote>
    </Sheet>
  )
}

/* ======================= Surpresa na agenda ======================= */

export function SurpriseRevealSheet({ item, open, onClose }) {
  const { actions, notify, confirm } = useApp()
  const [peek, setPeek] = useState(false)

  useEffect(() => {
    if (!open) setPeek(false)
  }, [open])

  if (!item?.surprise) return null
  const surprise = item.surprise
  const open_ = isSurpriseRevealed(surprise)
  const visible = open_ || peek
  const activity = surprise.activityId ? getActivity(surprise.activityId) : null

  const remove = async () => {
    const ok = await confirm({
      title: 'Cancelar esta surpresa?',
      message: 'Os detalhes que escreveste serão eliminados.',
      confirmLabel: 'Cancelar surpresa',
    })
    if (!ok) return
    actions.removeSurprise(surprise.id)
    notify('Surpresa cancelada.')
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={visible ? surprise.title : 'Surpresa a caminho'}
      subtitle={`${formatLong(surprise.dateKey)} · ${surprise.start || 'hora a combinar'}`}
      footer={
        <div className="flex gap-2.5">
          <IconButton icon="Trash2" label="Cancelar surpresa" onClick={remove} size={44} />
          {!open_ ? (
            <Button
              full
              icon="Sparkles"
              onClick={() => {
                actions.updateSurprise(surprise.id, { revealed: true })
                notify('Surpresa revelada ❤')
              }}
            >
              Revelar agora
            </Button>
          ) : (
            <Button
              full
              variant={surprise.done ? 'soft' : 'primary'}
              icon={surprise.done ? 'RotateCcw' : 'Check'}
              onClick={() => {
                actions.updateSurprise(surprise.id, { done: !surprise.done })
                notify(surprise.done ? 'Marcada como por fazer.' : 'Surpresa concluída ❤')
                onClose()
              }}
            >
              {surprise.done ? 'Desmarcar' : 'Marcar como feita'}
            </Button>
          )}
        </div>
      }
    >
      {!visible ? (
        <div className="card flex flex-col items-center px-6 py-10 text-center">
          <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-blush text-ruby animate-heartbeat">
            <Icon name="Gift" size={28} />
          </div>
          <h3 className="font-display text-[18px] text-ink">Está tudo preparado</h3>
          <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-ink-soft">
            Alguém planeou alguma coisa para {formatLong(surprise.dateKey)}. Os detalhes ficam
            escondidos até ao momento certo.
          </p>
          <Button className="mt-4" variant="outline" icon="Eye" onClick={() => setPeek(true)}>
            Espreitar (fui eu que planeei)
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {peek && !open_ && (
            <p className="flex items-center gap-2 rounded-2xl bg-[#FDF0E0] p-3 text-[12px] text-[#A8702A]">
              <Icon name="EyeOff" size={14} />
              Modo espreitar — continua escondida para quem não planeou.
            </p>
          )}
          {surprise.message && (
            <p className="rounded-2xl bg-blush/60 p-4 text-center font-display text-[15px] leading-relaxed text-ink">
              “{surprise.message}”
            </p>
          )}
          <div className="grid grid-cols-2 gap-2.5">
            <InfoTile icon="MapPin" label="Local" value={surprise.place || 'A combinar'} />
            <InfoTile icon="Wallet" label="Orçamento" value={formatCVE(surprise.budget)} />
            <InfoTile icon="Tag" label="Tipo" value={surprise.type || 'Encontro'} />
            <InfoTile icon="Clock" label="Hora" value={surprise.start || 'A combinar'} />
          </div>
          {activity && (
            <Card className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush text-ruby">
                <Icon name={activity.icon} size={18} />
              </span>
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-ink">{activity.name}</p>
                <p className="text-[12px] text-ink-soft">{minutesLabel(activity.duration)}</p>
              </div>
            </Card>
          )}
        </div>
      )}
    </Sheet>
  )
}

export function InfoTile({ icon, label, value }) {
  return (
    <div className="card p-3">
      <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-ink-soft/80">
        <Icon name={icon} size={12} />
        {label}
      </span>
      <span className="mt-1 block text-[13.5px] font-semibold leading-snug text-ink">{value}</span>
    </div>
  )
}

/* ======================= Momento em destaque ======================= */

export function NextMomentCard({ next, onOpen }) {
  const activity = next?.item?.activityId ? getActivity(next.item.activityId) : null

  if (!next) {
    return (
      <Card className="bg-gradient-to-br from-blush to-[#fdf0f3]">
        <p className="font-display text-[17px] text-ink">Nada marcado por agora</p>
        <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
          A agenda está livre — o que é uma excelente desculpa para inventar alguma coisa.
        </p>
      </Card>
    )
  }

  const { item, dateKey } = next

  return (
    <button
      type="button"
      onClick={() => onOpen(item)}
      className="press card relative w-full overflow-hidden p-0 text-left"
    >
      <div className="bg-gradient-to-br from-ruby to-[#e88ca8] px-5 py-4 text-white">
        <span className="flex items-center gap-1.5 text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/80">
          <Icon name="Heart" size={12} className="fill-white/90" />
          O nosso próximo momento
        </span>
        <h3 className="mt-2 font-display text-[22px] leading-tight">{item.title}</h3>
        <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-white/90">
          <span className="flex items-center gap-1.5">
            <Icon name="CalendarDays" size={13} />
            {relativeDay(dateKey)}
          </span>
          <span className="flex items-center gap-1.5">
            <Icon name="Clock" size={13} />
            {item.allDay ? 'Dia inteiro' : `${item.start}${item.end ? ` – ${item.end}` : ''}`}
          </span>
        </p>
      </div>
      <div className="flex items-center justify-between gap-3 px-5 py-3">
        <span className="flex min-w-0 items-center gap-2 text-[13px] text-ink-soft">
          <Icon name="MapPin" size={14} className="shrink-0 text-ruby" />
          <span className="truncate">{item.place || 'Local por combinar'}</span>
        </span>
        {activity && (
          <Badge tone="rose" icon="Sparkles">
            {activity.name}
          </Badge>
        )}
      </div>
    </button>
  )
}

/* ======================= Seletor de fotografia ======================= */

export function PhotoPicker({ value, onChange, label = 'Fotografia', round, className }) {
  const { notify } = useApp()
  const [busy, setBusy] = useState(false)

  const handle = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    try {
      const dataUrl = await readImageAsDataUrl(file)
      onChange(dataUrl)
    } catch {
      notify('Não foi possível usar essa imagem.', { tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={cx('flex items-center gap-3', className)}>
      <label
        className={cx(
          'press relative flex h-20 w-20 shrink-0 cursor-pointer items-center justify-center overflow-hidden border border-dashed border-rose/60 bg-blush/40 text-ruby',
          round ? 'rounded-full' : 'rounded-2xl',
        )}
      >
        <input type="file" accept="image/*" className="sr-only" onChange={handle} />
        {value ? (
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon name={busy ? 'Loader' : 'ImagePlus'} size={22} className={busy ? 'animate-spin' : ''} />
        )}
      </label>
      <div className="min-w-0 flex-1">
        <p className="text-[13px] font-semibold text-ink">{label}</p>
        <p className="text-[12px] leading-snug text-ink-soft">
          {value ? 'Guardada neste telemóvel.' : 'Toca para escolher uma imagem.'}
        </p>
        {value && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="press mt-1 text-[12px] font-semibold text-ruby"
          >
            Remover
          </button>
        )}
      </div>
    </div>
  )
}

/* ======================= Grelha de fotografias ======================= */

export function PhotoStrip({ photos = [], onRemove }) {
  if (!photos.length) return null
  return (
    <div className="flex gap-2 overflow-x-auto no-scrollbar">
      {photos.map((photo, index) => (
        <div key={index} className="relative shrink-0">
          <img src={photo} alt="" className="h-24 w-24 rounded-2xl object-cover" />
          {onRemove && (
            <button
              type="button"
              aria-label="Remover fotografia"
              onClick={() => onRemove(index)}
              className="press absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-ink text-white"
            >
              <Icon name="X" size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  )
}

/* ======================= Pesquisa ======================= */

export function SearchBar({ value, onChange, placeholder = 'Procurar...' }) {
  return (
    <div className="relative">
      <Icon
        name="Search"
        size={17}
        className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-soft/60"
      />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-line bg-white py-3 pl-11 pr-10 text-[14px] text-ink outline-none transition placeholder:text-ink-soft/50 focus:border-rose focus:ring-4 focus:ring-blush/60"
      />
      {value && (
        <button
          type="button"
          aria-label="Limpar"
          onClick={() => onChange('')}
          className="press absolute right-3 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full bg-[#f4ecef] text-ink-soft"
        >
          <Icon name="X" size={13} />
        </button>
      )}
    </div>
  )
}

export function useFilteredActivities({ query, category, onlyFavorites, favorites }) {
  return useMemo(() => {
    const term = query.trim().toLowerCase()
    return ACTIVITIES.filter((activity) => {
      if (category !== 'todas' && activity.category !== category) return false
      if (onlyFavorites && !favorites.includes(activity.id)) return false
      if (!term) return true
      return (
        activity.name.toLowerCase().includes(term) ||
        activity.description.toLowerCase().includes(term) ||
        activity.place.toLowerCase().includes(term)
      )
    })
  }, [query, category, onlyFavorites, favorites])
}
