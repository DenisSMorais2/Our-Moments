/** Planeador de Surpresas — organizar um encontro sem estragar a surpresa. */

import { useEffect, useState } from 'react'
import {
  Badge,
  Button,
  Card,
  Chip,
  EmptyState,
  Field,
  Icon,
  IconButton,
  Input,
  LoveNote,
  SectionTitle,
  Select,
  Sheet,
  Textarea,
  Toggle,
} from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { useApp } from '../state/AppContext.jsx'
import { ACTIVITIES, getActivity } from '../data/activities.js'
import { PLACES } from '../data/places.js'
import { EMPTY_MESSAGES } from '../data/quotes.js'
import {
  cx,
  formatCVE,
  formatFull,
  isSurpriseRevealed,
  relativeDay,
  todayKey,
} from '../lib/utils.js'

const SURPRISE_TYPES = [
  { id: 'Jantar', icon: 'Utensils' },
  { id: 'Passeio', icon: 'Footprints' },
  { id: 'Praia', icon: 'Waves' },
  { id: 'Noite em casa', icon: 'Home' },
  { id: 'Presente', icon: 'Gift' },
  { id: 'Viagem curta', icon: 'Car' },
]

export default function Surprises() {
  const { state, actions, notify, confirm } = useApp()
  const [editing, setEditing] = useState(null)

  const upcoming = [...state.surprises].sort((a, b) => (a.dateKey > b.dateKey ? 1 : -1))

  const remove = async (surprise) => {
    const ok = await confirm({
      title: 'Cancelar esta surpresa?',
      message: 'Tudo o que escreveste sobre ela será eliminado.',
      confirmLabel: 'Cancelar surpresa',
    })
    if (!ok) return
    actions.removeSurprise(surprise.id)
    notify('Surpresa cancelada.')
  }

  return (
    <Page>
      <PageHeader
        title="Planeador de Surpresas"
        subtitle="Prepara tudo em segredo. A app guarda o resto."
        icon="Gift"
        back="/nos"
        action={
          <IconButton
            icon="Plus"
            label="Nova surpresa"
            tone="solid"
            size={42}
            onClick={() => setEditing({ dateKey: todayKey() })}
          />
        }
      />

      <Card className="bg-gradient-to-br from-blush to-[#fff3f6]">
        <div className="flex items-start gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white text-ruby">
            <Icon name="Sparkles" size={20} />
          </span>
          <div>
            <p className="text-[14px] font-semibold text-ink">Como funciona o modo surpresa</p>
            <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
              Enquanto estiver escondida, a agenda mostra apenas "Surpresa a caminho". Os detalhes
              aparecem quando escolheres revelar — ou automaticamente na data e hora que definires.
            </p>
          </div>
        </div>
      </Card>

      <section className="mt-6">
        <SectionTitle
          title="Surpresas planeadas"
          icon="CalendarHeart"
          subtitle={`${state.surprises.length} no total.`}
        />

        {upcoming.length === 0 ? (
          <EmptyState
            icon="Gift"
            title="Nenhuma surpresa a caminho"
            message={EMPTY_MESSAGES.surprises}
            action={
              <Button icon="Plus" onClick={() => setEditing({ dateKey: todayKey() })}>
                Planear surpresa
              </Button>
            }
          />
        ) : (
          <div className="space-y-3">
            {upcoming.map((surprise) => {
              const open = isSurpriseRevealed(surprise)
              const activity = surprise.activityId ? getActivity(surprise.activityId) : null
              return (
                <Card key={surprise.id} className={cx('p-0 overflow-hidden', surprise.done && 'opacity-70')}>
                  <div
                    className={cx(
                      'flex items-center gap-3 px-4 py-3',
                      open ? 'bg-blush/50' : 'bg-ink text-white',
                    )}
                  >
                    <Icon name={open ? 'Sparkles' : 'Lock'} size={17} className={open ? 'text-ruby' : ''} />
                    <div className="min-w-0 flex-1">
                      <p className={cx('truncate text-[14.5px] font-semibold', open ? 'text-ink' : 'text-white')}>
                        {open ? surprise.title : 'Surpresa escondida'}
                      </p>
                      <p className={cx('text-[12px]', open ? 'text-ink-soft' : 'text-white/70')}>
                        {relativeDay(surprise.dateKey)} · {surprise.start || 'hora a combinar'}
                      </p>
                    </div>
                    <Badge tone={open ? 'rose' : 'neutral'}>{surprise.type || 'Encontro'}</Badge>
                  </div>

                  <div className="space-y-2.5 p-4">
                    {open ? (
                      <>
                        {surprise.message && (
                          <p className="rounded-2xl bg-[#fff6f8] p-3 text-center font-display text-[14px] italic leading-relaxed text-ink">
                            “{surprise.message}”
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1.5">
                          <Badge icon="CalendarDays">{formatFull(surprise.dateKey)}</Badge>
                          {surprise.place && <Badge icon="MapPin">{surprise.place}</Badge>}
                          <Badge icon="Wallet">{formatCVE(surprise.budget)}</Badge>
                          {activity && <Badge icon="Sparkles">{activity.name}</Badge>}
                        </div>
                      </>
                    ) : (
                      <p className="text-[12.5px] leading-relaxed text-ink-soft">
                        Os detalhes ficam escondidos
                        {surprise.revealAt
                          ? ` até ${new Date(surprise.revealAt).toLocaleString('pt-PT', {
                              day: 'numeric',
                              month: 'long',
                              hour: '2-digit',
                              minute: '2-digit',
                            })}.`
                          : ' até alguém escolher revelar.'}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-2 pt-1">
                      {!open && (
                        <Button
                          size="sm"
                          icon="Sparkles"
                          onClick={() => {
                            actions.updateSurprise(surprise.id, { revealed: true })
                            notify('Surpresa revelada ❤')
                          }}
                        >
                          Revelar
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant={surprise.done ? 'soft' : 'outline'}
                        icon={surprise.done ? 'RotateCcw' : 'Check'}
                        onClick={() => {
                          actions.updateSurprise(surprise.id, { done: !surprise.done })
                          notify(surprise.done ? 'Marcada por fazer.' : 'Surpresa concluída ❤')
                        }}
                      >
                        {surprise.done ? 'Desmarcar' : 'Já aconteceu'}
                      </Button>
                      <Button size="sm" variant="ghost" icon="PenLine" onClick={() => setEditing(surprise)}>
                        Editar
                      </Button>
                      <IconButton
                        icon="Trash2"
                        label="Cancelar"
                        size={34}
                        onClick={() => remove(surprise)}
                      />
                    </div>
                  </div>
                </Card>
              )
            })}
          </div>
        )}
      </section>

      <LoveNote className="mt-7 mb-2">
        Surpreender é dizer "pensei em ti" sem usar palavras.
      </LoveNote>

      <SurpriseSheet open={Boolean(editing)} initial={editing} onClose={() => setEditing(null)} />
    </Page>
  )
}

function SurpriseSheet({ open, onClose, initial }) {
  const { state, actions, notify } = useApp()
  const editing = Boolean(initial?.id)
  const [form, setForm] = useState(null)

  useEffect(() => {
    if (!open) return
    setForm({
      title: '',
      type: 'Jantar',
      dateKey: todayKey(),
      start: '20:00',
      place: '',
      budget: state.profile.budget || 2000,
      message: '',
      ...initial,
      activityId: initial?.activityId || '',
      revealAt: initial?.revealAt ? initial.revealAt.slice(0, 16) : '',
      hidden: initial?.id ? !initial.revealed : true,
    })
  }, [open, initial, state.profile.budget])

  if (!form) return null

  const save = () => {
    if (!form.title.trim()) {
      notify('Dá um nome a esta surpresa.', { tone: 'error', icon: 'PenLine' })
      return
    }
    const payload = {
      title: form.title.trim(),
      type: form.type,
      dateKey: form.dateKey,
      start: form.start,
      place: form.place,
      budget: Number(form.budget) || 0,
      activityId: form.activityId || null,
      message: form.message,
      revealed: !form.hidden,
      revealAt: form.hidden && form.revealAt ? new Date(form.revealAt).toISOString() : null,
    }
    if (editing) {
      actions.updateSurprise(initial.id, payload)
      notify('Surpresa atualizada.')
    } else {
      actions.addSurprise(payload)
      notify('Surpresa guardada. Boca fechada ❤', { icon: 'Gift' })
    }
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar surpresa' : 'Nova surpresa'}
      subtitle="Só quem planeia precisa de saber."
      footer={
        <Button full icon="Check" onClick={save}>
          {editing ? 'Guardar' : 'Guardar surpresa'}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label="Nome da surpresa" required>
          <Input
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            placeholder="Jantar no terraço, passeio ao Monte Verde..."
          />
        </Field>

        <Field label="Tipo de encontro">
          <div className="flex flex-wrap gap-2">
            {SURPRISE_TYPES.map((type) => (
              <Chip
                key={type.id}
                icon={type.icon}
                active={form.type === type.id}
                onClick={() => setForm((c) => ({ ...c, type: type.id }))}
              >
                {type.id}
              </Chip>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Data">
            <Input
              type="date"
              value={form.dateKey}
              onChange={(e) => setForm((c) => ({ ...c, dateKey: e.target.value }))}
            />
          </Field>
          <Field label="Hora">
            <Input
              type="time"
              value={form.start}
              onChange={(e) => setForm((c) => ({ ...c, start: e.target.value }))}
            />
          </Field>
        </div>

        <Field label="Orçamento (CVE)">
          <Input
            type="number"
            min="0"
            step="100"
            value={form.budget}
            onChange={(e) => setForm((c) => ({ ...c, budget: e.target.value }))}
          />
        </Field>

        <Field label="Local">
          <Input
            list="locais-surpresa"
            value={form.place}
            onChange={(e) => setForm((c) => ({ ...c, place: e.target.value }))}
            placeholder="Escolhe ou escreve um lugar"
          />
          <datalist id="locais-surpresa">
            {PLACES.map((place) => (
              <option key={place.id} value={place.name} />
            ))}
          </datalist>
        </Field>

        <Field label="Atividade">
          <Select
            value={form.activityId}
            onChange={(e) => setForm((c) => ({ ...c, activityId: e.target.value }))}
          >
            <option value="">Sem atividade associada</option>
            {ACTIVITIES.map((activity) => (
              <option key={activity.id} value={activity.id}>
                {activity.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Mensagem especial">
          <Textarea
            rows={3}
            value={form.message}
            onChange={(e) => setForm((c) => ({ ...c, message: e.target.value }))}
            placeholder="O que queres dizer quando a surpresa for revelada."
          />
        </Field>

        <Card>
          <Toggle
            checked={form.hidden}
            onChange={(value) => setForm((c) => ({ ...c, hidden: value }))}
            label="Modo surpresa"
            description="Esconde os detalhes na agenda até ao momento certo."
          />
          {form.hidden && (
            <Field className="mt-3" label="Revelar automaticamente em" hint="Opcional — deixa vazio para revelares à mão.">
              <Input
                type="datetime-local"
                value={form.revealAt}
                onChange={(e) => setForm((c) => ({ ...c, revealAt: e.target.value }))}
              />
            </Field>
          )}
        </Card>
      </div>
    </Sheet>
  )
}
