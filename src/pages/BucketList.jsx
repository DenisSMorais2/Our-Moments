/** Lista de Desejos — 50 coisas que queremos fazer juntos. */

import { useEffect, useMemo, useState } from 'react'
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
  ProgressBar,
  SegmentedControl,
  Select,
  Sheet,
  Textarea,
} from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { PhotoPicker, SearchBar } from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { BUCKET_CATEGORIES, PRIORITIES } from '../data/bucketlist.js'
import { EMPTY_MESSAGES } from '../data/quotes.js'
import { cx, formatShort } from '../lib/utils.js'

const priorityOf = (id) => PRIORITIES.find((p) => p.id === id) || PRIORITIES[1]
const categoryOf = (id) => BUCKET_CATEGORIES.find((c) => c.id === id) || BUCKET_CATEGORIES[0]

export default function BucketList() {
  const { state, derived, actions, notify, confirm } = useApp()
  const [filter, setFilter] = useState('todos')
  const [category, setCategory] = useState('todas')
  const [query, setQuery] = useState('')
  const [editing, setEditing] = useState(null)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    return state.bucket.filter((item) => {
      if (filter === 'feitos' && !item.done) return false
      if (filter === 'por-fazer' && item.done) return false
      if (category !== 'todas' && item.category !== category) return false
      if (term && !item.title.toLowerCase().includes(term)) return false
      return true
    })
  }, [state.bucket, filter, category, query])

  const sorted = useMemo(() => {
    const weight = { alta: 0, media: 1, baixa: 2 }
    return [...results].sort((a, b) => {
      if (a.done !== b.done) return a.done ? 1 : -1
      return (weight[a.priority] ?? 1) - (weight[b.priority] ?? 1)
    })
  }, [results])

  const remove = async (item) => {
    const ok = await confirm({
      title: 'Eliminar este desejo?',
      message: `"${item.title}" vai desaparecer da lista.`,
      confirmLabel: 'Eliminar',
    })
    if (!ok) return
    actions.removeBucketItem(item.id)
    notify('Desejo eliminado.')
  }

  const toggle = (item) => {
    actions.toggleBucketItem(item.id)
    notify(item.done ? 'Voltou para a lista.' : 'Mais um riscado da lista ❤', {
      icon: item.done ? 'RotateCcw' : 'PartyPopper',
    })
  }

  return (
    <Page>
      <PageHeader
        title="Lista de Desejos"
        subtitle="Tudo o que ainda querem fazer os dois."
        icon="ListChecks"
        back="/nos"
        action={
          <IconButton
            icon="Plus"
            label="Novo desejo"
            tone="solid"
            size={42}
            onClick={() => setEditing({})}
          />
        }
      />

      {/* Progresso */}
      <Card className="bg-gradient-to-br from-[#E4F3EF] to-white">
        <div className="flex items-end justify-between gap-3">
          <div>
            <p className="font-display text-[30px] leading-none text-ink">
              {derived.bucketPercent}
              <span className="text-[16px]">%</span>
            </p>
            <p className="mt-1 text-[12.5px] text-ink-soft">
              {derived.bucketDone} de {derived.bucketTotal} desejos realizados
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-[#3F8F7E]">
            <Icon name="Trophy" size={22} />
          </span>
        </div>
        <ProgressBar className="mt-3" value={derived.bucketPercent / 100} tint="#3F8F7E" />
      </Card>

      <div className="mt-4">
        <SearchBar value={query} onChange={setQuery} placeholder="Procurar desejo..." />
      </div>

      <SegmentedControl
        className="mt-3"
        value={filter}
        onChange={setFilter}
        options={[
          { value: 'todos', label: 'Todos' },
          { value: 'por-fazer', label: 'Por fazer' },
          { value: 'feitos', label: 'Realizados' },
        ]}
      />

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        <Chip active={category === 'todas'} onClick={() => setCategory('todas')}>
          Todas
        </Chip>
        {BUCKET_CATEGORIES.map((cat) => (
          <Chip
            key={cat.id}
            tint={cat.tint}
            active={category === cat.id}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </Chip>
        ))}
      </div>

      <section className="mt-4 space-y-2.5">
        {sorted.length === 0 ? (
          <EmptyState
            icon="ListChecks"
            title="Nada por aqui"
            message={state.bucket.length === 0 ? EMPTY_MESSAGES.bucket : 'Experimentem outro filtro.'}
            action={
              <Button icon="Plus" onClick={() => setEditing({})}>
                Adicionar desejo
              </Button>
            }
          />
        ) : (
          sorted.map((item) => {
            const priority = priorityOf(item.priority)
            const cat = categoryOf(item.category)
            return (
              <article
                key={item.id}
                className={cx('card flex gap-3 p-3.5 transition', item.done && 'opacity-70')}
              >
                <button
                  type="button"
                  aria-label={item.done ? 'Marcar por fazer' : 'Marcar como realizado'}
                  onClick={() => toggle(item)}
                  className="press mt-0.5 shrink-0"
                >
                  <span
                    className={cx(
                      'flex h-7 w-7 items-center justify-center rounded-full border-2 transition',
                      item.done
                        ? 'border-[#3F8F7E] bg-[#3F8F7E] text-white'
                        : 'border-[#e0d4d8] text-transparent',
                    )}
                  >
                    <Icon name="Check" size={14} />
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setEditing(item)}
                  className="min-w-0 flex-1 text-left"
                >
                  <p
                    className={cx(
                      'text-[14.5px] font-semibold leading-snug text-ink',
                      item.done && 'line-through decoration-ink-soft/40',
                    )}
                  >
                    {item.title}
                  </p>
                  <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                    <Badge style={{ backgroundColor: `${cat.tint}1a`, color: cat.tint }}>
                      {cat.label}
                    </Badge>
                    {!item.done && (
                      <Badge style={{ backgroundColor: `${priority.tint}1a`, color: priority.tint }}>
                        {priority.label}
                      </Badge>
                    )}
                    {item.done && item.doneDate && (
                      <Badge tone="mint" icon="CalendarCheck">
                        {formatShort(item.doneDate)}
                      </Badge>
                    )}
                  </div>
                  {item.note && (
                    <p className="mt-1.5 text-[12px] leading-snug text-ink-soft">{item.note}</p>
                  )}
                </button>

                {item.photo && (
                  <img src={item.photo} alt="" className="h-14 w-14 shrink-0 rounded-xl object-cover" />
                )}
                <IconButton
                  icon="Trash2"
                  label="Eliminar"
                  size={32}
                  className="mt-0.5 shrink-0"
                  onClick={() => remove(item)}
                />
              </article>
            )
          })
        )}
      </section>

      <LoveNote className="mt-7 mb-2">Uma lista é um mapa do que vem aí.</LoveNote>

      <BucketSheet open={Boolean(editing)} initial={editing} onClose={() => setEditing(null)} />
    </Page>
  )
}

function BucketSheet({ open, onClose, initial }) {
  const { actions, notify } = useApp()
  const editing = Boolean(initial?.id)
  const [form, setForm] = useState({ title: '', category: 'romance', priority: 'media', note: '', photo: null })

  useEffect(() => {
    if (open) {
      setForm({
        title: '',
        category: 'romance',
        priority: 'media',
        note: '',
        photo: null,
        ...initial,
      })
    }
  }, [open, initial])

  const save = () => {
    if (!form.title.trim()) {
      notify('Escrevam o que querem fazer.', { tone: 'error', icon: 'PenLine' })
      return
    }
    if (editing) {
      actions.updateBucketItem(initial.id, form)
      notify('Desejo atualizado.')
    } else {
      actions.addBucketItem(form)
      notify('Desejo adicionado à lista ❤')
    }
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar desejo' : 'Novo desejo'}
      footer={
        <Button full icon="Check" onClick={save}>
          {editing ? 'Guardar' : 'Adicionar à lista'}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label="O que querem fazer" required>
          <Input
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            placeholder="Ver o nascer do sol na Laginha..."
            autoFocus={!editing}
          />
        </Field>

        <Field label="Categoria">
          <Select
            value={form.category}
            onChange={(e) => setForm((c) => ({ ...c, category: e.target.value }))}
          >
            {BUCKET_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.label}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Prioridade">
          <div className="flex gap-2">
            {PRIORITIES.map((priority) => (
              <Chip
                key={priority.id}
                active={form.priority === priority.id}
                tint={priority.tint}
                onClick={() => setForm((c) => ({ ...c, priority: priority.id }))}
              >
                {priority.label}
              </Chip>
            ))}
          </div>
        </Field>

        <Field label="Nota">
          <Textarea
            rows={3}
            value={form.note}
            onChange={(e) => setForm((c) => ({ ...c, note: e.target.value }))}
            placeholder="Detalhes, ideias, o que é preciso..."
          />
        </Field>

        <PhotoPicker
          label="Fotografia"
          value={form.photo}
          onChange={(photo) => setForm((c) => ({ ...c, photo }))}
        />
      </div>
    </Sheet>
  )
}
