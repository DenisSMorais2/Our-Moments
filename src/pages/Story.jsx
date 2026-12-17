/** Nossa História — diário, álbuns e timeline do casal. */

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
  Select,
  Sheet,
  Textarea,
} from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { PhotoStrip } from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { EMPTY_MESSAGES } from '../data/quotes.js'
import { cx, formatFull, monthLabel, readImageAsDataUrl, todayKey } from '../lib/utils.js'

export default function Story() {
  const { state, actions, notify, confirm } = useApp()
  const [album, setAlbum] = useState('todos')
  const [editing, setEditing] = useState(null)
  const [albumSheet, setAlbumSheet] = useState(false)

  const memories = useMemo(() => {
    const list = album === 'todos' ? state.memories : state.memories.filter((m) => m.albumId === album)
    return [...list].sort((a, b) => (a.dateKey < b.dateKey ? 1 : -1))
  }, [state.memories, album])

  const grouped = useMemo(() => {
    const groups = []
    memories.forEach((memory) => {
      const label = monthLabel(memory.dateKey)
      const last = groups[groups.length - 1]
      if (last && last.label === label) last.items.push(memory)
      else groups.push({ label, items: [memory] })
    })
    return groups
  }, [memories])

  const removeMemory = async (memory) => {
    const ok = await confirm({
      title: 'Eliminar esta memória?',
      message: 'As fotografias guardadas nela também desaparecem.',
      confirmLabel: 'Eliminar',
    })
    if (!ok) return
    actions.removeMemory(memory.id)
    notify('Memória eliminada.')
  }

  const photoCount = state.memories.reduce((sum, m) => sum + (m.photos?.length || 0), 0)

  return (
    <Page>
      <PageHeader
        title="Nossa História"
        subtitle="O diário do que já viveram juntos."
        icon="Album"
        back="/nos"
        action={
          <IconButton
            icon="Plus"
            label="Nova memória"
            tone="solid"
            size={42}
            onClick={() => setEditing({ dateKey: todayKey() })}
          />
        }
      />

      <div className="grid grid-cols-3 gap-2.5">
        <SummaryTile icon="BookHeart" value={state.memories.length} label="memórias" />
        <SummaryTile icon="Images" value={photoCount} label="fotografias" />
        <SummaryTile icon="FolderHeart" value={state.albums.length} label="álbuns" />
      </div>

      {/* Álbuns */}
      <div className="-mx-4 mt-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        <Chip active={album === 'todos'} onClick={() => setAlbum('todos')}>
          Tudo
        </Chip>
        {state.albums.map((item) => (
          <Chip key={item.id} icon="FolderHeart" active={album === item.id} onClick={() => setAlbum(item.id)}>
            {item.name}
          </Chip>
        ))}
        <Chip icon="FolderPlus" onClick={() => setAlbumSheet(true)}>
          Novo álbum
        </Chip>
      </div>

      {/* Timeline */}
      <section className="mt-6">
        {memories.length === 0 ? (
          <EmptyState
            icon="BookHeart"
            title="A vossa história começa aqui"
            message={EMPTY_MESSAGES.memories}
            action={
              <Button icon="PenLine" onClick={() => setEditing({ dateKey: todayKey() })}>
                Escrever a primeira
              </Button>
            }
          />
        ) : (
          <div className="relative pl-6">
            <span className="absolute left-[7px] top-2 bottom-2 w-[2px] rounded-full bg-gradient-to-b from-rose via-blush to-transparent" />
            {grouped.map((group) => (
              <div key={group.label} className="mb-6">
                <div className="relative mb-3">
                  <span className="absolute -left-[22px] top-1.5 h-3.5 w-3.5 rounded-full border-[3px] border-cream bg-ruby" />
                  <h3 className="font-display text-[15px] text-ruby">{group.label}</h3>
                </div>
                <div className="space-y-3">
                  {group.items.map((memory) => (
                    <MemoryCard
                      key={memory.id}
                      memory={memory}
                      albums={state.albums}
                      onEdit={() => setEditing(memory)}
                      onRemove={() => removeMemory(memory)}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <LoveNote className="mt-5 mb-2">
        Daqui a dez anos, vão agradecer por terem escrito isto.
      </LoveNote>

      <MemorySheet
        open={Boolean(editing)}
        initial={editing}
        albums={state.albums}
        onClose={() => setEditing(null)}
      />
      <AlbumSheet open={albumSheet} onClose={() => setAlbumSheet(false)} />
    </Page>
  )
}

function SummaryTile({ icon, value, label }) {
  return (
    <div className="card px-3 py-3.5 text-center">
      <Icon name={icon} size={17} className="mx-auto text-ruby" />
      <p className="mt-1.5 font-display text-[18px] leading-none text-ink">{value}</p>
      <p className="mt-1 text-[11px] text-ink-soft">{label}</p>
    </div>
  )
}

function MemoryCard({ memory, albums, onEdit, onRemove }) {
  const album = albums.find((a) => a.id === memory.albumId)
  return (
    <article className="card relative overflow-hidden p-0">
      {memory.photos?.length > 0 && (
        <div className={cx('grid gap-0.5', memory.photos.length === 1 ? 'grid-cols-1' : 'grid-cols-2')}>
          {memory.photos.slice(0, 4).map((photo, index) => (
            <img
              key={index}
              src={photo}
              alt=""
              className={cx(
                'w-full object-cover',
                memory.photos.length === 1 ? 'h-44' : 'h-28',
              )}
            />
          ))}
        </div>
      )}
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h4 className="font-display text-[16px] leading-snug text-ink">
              {memory.title || 'Sem título'}
            </h4>
            <p className="mt-0.5 text-[12px] text-ink-soft">{formatFull(memory.dateKey)}</p>
          </div>
          <div className="flex shrink-0 gap-1">
            <IconButton icon="PenLine" label="Editar" size={32} onClick={onEdit} />
            <IconButton icon="Trash2" label="Eliminar" size={32} onClick={onRemove} />
          </div>
        </div>
        {memory.text && (
          <p className="mt-2 whitespace-pre-line text-[13px] leading-relaxed text-ink-soft">
            {memory.text}
          </p>
        )}
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {memory.place && <Badge icon="MapPin">{memory.place}</Badge>}
          {album && (
            <Badge tone="rose" icon="FolderHeart">
              {album.name}
            </Badge>
          )}
          {memory.photos?.length > 0 && <Badge icon="Images">{memory.photos.length}</Badge>}
        </div>
      </div>
    </article>
  )
}

function MemorySheet({ open, onClose, initial, albums }) {
  const { actions, notify } = useApp()
  const editing = Boolean(initial?.id)
  const [form, setForm] = useState({
    title: '',
    dateKey: todayKey(),
    text: '',
    place: '',
    albumId: '',
    photos: [],
  })
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (open) {
      setForm({
        title: '',
        dateKey: todayKey(),
        text: '',
        place: '',
        photos: [],
        ...initial,
        albumId: initial?.albumId || '',
      })
    }
  }, [open, initial])

  const addPhotos = async (event) => {
    const files = Array.from(event.target.files || [])
    event.target.value = ''
    if (!files.length) return
    setBusy(true)
    try {
      const results = []
      for (const file of files.slice(0, 4)) {
        results.push(await readImageAsDataUrl(file))
      }
      setForm((current) => ({ ...current, photos: [...current.photos, ...results].slice(0, 8) }))
    } catch {
      notify('Não foi possível usar essa imagem.', { tone: 'error' })
    } finally {
      setBusy(false)
    }
  }

  const save = () => {
    if (!form.title.trim() && !form.text.trim()) {
      notify('Escrevam pelo menos um título ou um texto.', { tone: 'error', icon: 'PenLine' })
      return
    }
    const payload = { ...form, albumId: form.albumId || null }
    if (editing) {
      actions.updateMemory(initial.id, payload)
      notify('Memória atualizada.')
    } else {
      actions.addMemory(payload)
      notify('Memória guardada ❤')
    }
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar memória' : 'Nova memória'}
      subtitle="Escrevam como se estivessem a contar a alguém."
      footer={
        <Button full icon="Check" onClick={save}>
          {editing ? 'Guardar alterações' : 'Guardar memória'}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label="Título">
          <Input
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            placeholder="O dia em que..."
          />
        </Field>

        <Field label="Data">
          <Input
            type="date"
            value={form.dateKey}
            onChange={(e) => setForm((c) => ({ ...c, dateKey: e.target.value }))}
          />
        </Field>

        <Field label="O que aconteceu">
          <Textarea
            rows={5}
            value={form.text}
            onChange={(e) => setForm((c) => ({ ...c, text: e.target.value }))}
            placeholder="O que fizeram, o que sentiram, o que ficou."
          />
        </Field>

        <Field label="Local">
          <Input
            value={form.place}
            onChange={(e) => setForm((c) => ({ ...c, place: e.target.value }))}
            placeholder="Praia da Laginha, casa, Monte Verde..."
          />
        </Field>

        <Field label="Álbum">
          <Select
            value={form.albumId}
            onChange={(e) => setForm((c) => ({ ...c, albumId: e.target.value }))}
          >
            <option value="">Sem álbum</option>
            {albums.map((album) => (
              <option key={album.id} value={album.id}>
                {album.name}
              </option>
            ))}
          </Select>
        </Field>

        <Field label="Fotografias" hint="Ficam guardadas só neste telemóvel.">
          <div className="space-y-2.5">
            <PhotoStrip
              photos={form.photos}
              onRemove={(index) =>
                setForm((c) => ({ ...c, photos: c.photos.filter((_, i) => i !== index) }))
              }
            />
            <label className="press flex h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-rose/60 bg-blush/30 text-[13.5px] font-semibold text-ruby">
              <input type="file" accept="image/*" multiple className="sr-only" onChange={addPhotos} />
              <Icon name={busy ? 'Loader' : 'ImagePlus'} size={17} className={busy ? 'animate-spin' : ''} />
              {busy ? 'A preparar...' : 'Adicionar fotografias'}
            </label>
          </div>
        </Field>
      </div>
    </Sheet>
  )
}

function AlbumSheet({ open, onClose }) {
  const { state, actions, notify, confirm } = useApp()
  const [name, setName] = useState('')

  const create = () => {
    if (!name.trim()) {
      notify('Dá um nome ao álbum.', { tone: 'error' })
      return
    }
    actions.addAlbum(name.trim())
    setName('')
    notify('Álbum criado.')
  }

  const remove = async (album) => {
    const ok = await confirm({
      title: `Eliminar "${album.name}"?`,
      message: 'As memórias deste álbum continuam guardadas, apenas ficam sem álbum.',
      confirmLabel: 'Eliminar álbum',
    })
    if (!ok) return
    actions.removeAlbum(album.id)
    notify('Álbum eliminado.')
  }

  return (
    <Sheet open={open} onClose={onClose} title="Álbuns" subtitle="Organizem as memórias por tema.">
      <div className="flex gap-2.5">
        <Input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Nome do álbum"
          onKeyDown={(e) => e.key === 'Enter' && create()}
        />
        <Button icon="Plus" onClick={create}>
          Criar
        </Button>
      </div>

      <div className="mt-4 space-y-2">
        {state.albums.length === 0 && (
          <p className="py-6 text-center text-[13px] text-ink-soft">{EMPTY_MESSAGES.albums}</p>
        )}
        {state.albums.map((album) => {
          const count = state.memories.filter((m) => m.albumId === album.id).length
          return (
            <Card key={album.id} className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush text-ruby">
                <Icon name="FolderHeart" size={18} />
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[14px] font-semibold text-ink">{album.name}</p>
                <p className="text-[12px] text-ink-soft">
                  {count} {count === 1 ? 'memória' : 'memórias'}
                </p>
              </div>
              <IconButton icon="Trash2" label="Eliminar" size={34} onClick={() => remove(album)} />
            </Card>
          )
        })}
      </div>
    </Sheet>
  )
}
