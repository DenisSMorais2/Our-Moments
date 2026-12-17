/** Perfil do Casal — configurações, rotina e cópia de segurança. */

import { useEffect, useRef, useState } from 'react'
import {
  Button,
  Card,
  Chip,
  Field,
  Icon,
  IconButton,
  Input,
  LoveNote,
  SectionTitle,
  Select,
  Sheet,
  Textarea,
} from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { PhotoPicker } from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { CATEGORIES } from '../data/activities.js'
import { EMPTY_MESSAGES } from '../data/quotes.js'
import { WEEKDAY_LONG, WEEKDAY_SHORT, downloadJson, formatFull, todayKey } from '../lib/utils.js'
import { hasRemoteAdapter } from '../lib/storage.js'

export default function Profile() {
  const { state, actions, notify, confirm, exportBackup } = useApp()
  const { profile } = state
  const [dateSheet, setDateSheet] = useState(false)
  const [slotSheet, setSlotSheet] = useState(null)
  const fileInput = useRef(null)

  const set = (key) => (event) => actions.updateProfile({ [key]: event.target.value })

  const togglePreference = (categoryId) => {
    const current = profile.preferences || []
    actions.updateProfile({
      preferences: current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    })
  }

  const doExport = () => {
    const stamp = todayKey()
    downloadJson(exportBackup(), `our-moments-backup-${stamp}.json`)
    notify('Cópia de segurança transferida.', { icon: 'Download' })
  }

  const doImport = async (event) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const ok = await confirm({
      title: 'Importar cópia de segurança?',
      message: 'Os dados atuais serão substituídos pelos do ficheiro.',
      confirmLabel: 'Importar',
      tone: 'warn',
      icon: 'Upload',
    })
    if (!ok) return
    try {
      const text = await file.text()
      actions.importState(JSON.parse(text))
      notify('Dados importados com sucesso ❤')
    } catch (error) {
      notify(error.message || 'Ficheiro inválido.', { tone: 'error' })
    }
  }

  const clearDemo = async () => {
    const ok = await confirm({
      title: 'Apagar os dados de demonstração?',
      message: 'Remove os exemplos que vieram com a app. O que vocês criaram mantém-se.',
      confirmLabel: 'Apagar exemplos',
    })
    if (!ok) return
    actions.clearDemoData()
    notify('Exemplos removidos.')
  }

  const resetAll = async () => {
    const ok = await confirm({
      title: 'Recomeçar do zero?',
      message: 'Tudo o que guardaram será eliminado deste telemóvel. Façam uma cópia antes.',
      confirmLabel: 'Apagar tudo',
    })
    if (!ok) return
    actions.resetEverything()
    notify('Aplicação reiniciada.')
  }

  const removeDate = async (entry) => {
    const ok = await confirm({
      title: 'Eliminar esta data?',
      message: entry.title,
      confirmLabel: 'Eliminar',
    })
    if (!ok) return
    actions.removeImportantDate(entry.id)
    notify('Data eliminada.')
  }

  const removeSlot = async (slot) => {
    const ok = await confirm({
      title: 'Eliminar este bloco da rotina?',
      message: `${slot.title} · ${WEEKDAY_LONG[slot.weekday]}`,
      confirmLabel: 'Eliminar',
    })
    if (!ok) return
    actions.removeRoutineSlot(slot.id)
    notify('Bloco eliminado da rotina.')
  }

  return (
    <Page>
      <PageHeader
        title="Perfil do Casal"
        subtitle="Tudo configurável — a app adapta-se a vocês."
        icon="Settings"
        back="/nos"
      />

      {/* Identidade */}
      <Card>
        <SectionTitle title="Quem somos" icon="Users" />
        <PhotoPicker
          round
          label="Fotografia do casal"
          value={profile.photo}
          onChange={(photo) => actions.updateProfile({ photo })}
        />
        <div className="mt-4 grid grid-cols-2 gap-3">
          <Field label="Namorado">
            <Input value={profile.boyfriendName} onChange={set('boyfriendName')} placeholder="Nome" />
          </Field>
          <Field label="Namorada">
            <Input value={profile.girlfriendName} onChange={set('girlfriendName')} placeholder="Nome" />
          </Field>
        </div>
        <Field className="mt-3" label="Início do relacionamento">
          <Input type="date" value={profile.startDate || ''} onChange={set('startDate')} />
        </Field>
        <Field className="mt-3" label="Frase especial do casal">
          <Textarea
            rows={2}
            value={profile.phrase}
            onChange={set('phrase')}
            placeholder="A frase que vos define."
          />
        </Field>
        <Field className="mt-3" label="Cidade">
          <Input value={profile.city} onChange={set('city')} />
        </Field>
      </Card>

      {/* Datas importantes */}
      <Card className="mt-4">
        <SectionTitle
          title="Datas importantes"
          icon="CalendarHeart"
          action={
            <Button size="sm" variant="soft" icon="Plus" onClick={() => setDateSheet(true)}>
              Adicionar
            </Button>
          }
        />
        {profile.importantDates.length === 0 ? (
          <p className="py-4 text-center text-[13px] leading-relaxed text-ink-soft">
            {EMPTY_MESSAGES.dates}
          </p>
        ) : (
          <div className="space-y-2">
            {profile.importantDates.map((entry) => (
              <div
                key={entry.id}
                className="flex items-center gap-3 rounded-2xl border border-line px-3.5 py-2.5"
              >
                <Icon name="Star" size={16} className="shrink-0 text-ruby" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{entry.title}</p>
                  <p className="text-[12px] text-ink-soft">{formatFull(entry.date)}</p>
                </div>
                <IconButton
                  icon="Trash2"
                  label="Eliminar"
                  size={32}
                  onClick={() => removeDate(entry)}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Preferências */}
      <Card className="mt-4">
        <SectionTitle
          title="Preferências de atividades"
          subtitle="Usadas na sugestão do dia."
          icon="Sparkles"
        />
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((category) => (
            <Chip
              key={category.id}
              icon={category.icon}
              tint={category.tint}
              active={profile.preferences?.includes(category.id)}
              onClick={() => togglePreference(category.id)}
            >
              {category.label}
            </Chip>
          ))}
        </div>
        <Field className="mt-4" label="Orçamento habitual por encontro (CVE)">
          <Input
            type="number"
            min="0"
            step="100"
            value={profile.budget}
            onChange={(event) => actions.updateProfile({ budget: Number(event.target.value) || 0 })}
          />
        </Field>
      </Card>

      {/* Rotina semanal */}
      <Card className="mt-4">
        <SectionTitle
          title="Horários semanais"
          subtitle="Os blocos fixos que se repetem."
          icon="Repeat"
          action={
            <Button
              size="sm"
              variant="soft"
              icon="Plus"
              onClick={() => setSlotSheet({ weekday: 1, start: '20:00', end: '22:00' })}
            >
              Novo
            </Button>
          }
        />
        <div className="space-y-2">
          {[...state.routine]
            .sort((a, b) => ((a.weekday + 6) % 7) - ((b.weekday + 6) % 7))
            .map((slot) => (
              <div
                key={slot.id}
                className="flex items-center gap-3 rounded-2xl border border-line px-3.5 py-2.5"
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blush text-ruby">
                  <Icon name={slot.icon} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13.5px] font-semibold text-ink">{slot.title}</p>
                  <p className="truncate text-[12px] text-ink-soft">
                    {WEEKDAY_LONG[slot.weekday]} · {slot.allDay ? 'dia inteiro' : `${slot.start}–${slot.end}`}
                  </p>
                </div>
                <IconButton icon="PenLine" label="Editar" size={32} onClick={() => setSlotSheet(slot)} />
                <IconButton icon="Trash2" label="Eliminar" size={32} onClick={() => removeSlot(slot)} />
              </div>
            ))}
        </div>
      </Card>

      {/* Dados */}
      <Card className="mt-4">
        <SectionTitle
          title="Os nossos dados"
          subtitle="Tudo fica guardado neste telemóvel."
          icon="Database"
        />
        <div className="grid grid-cols-2 gap-2.5">
          <Button variant="outline" icon="Download" onClick={doExport}>
            Exportar
          </Button>
          <Button variant="outline" icon="Upload" onClick={() => fileInput.current?.click()}>
            Importar
          </Button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="application/json"
          className="sr-only"
          onChange={doImport}
        />

        <div className="mt-3 space-y-2 text-[12.5px] text-ink-soft">
          <p className="flex items-center gap-2">
            <Icon name="HardDrive" size={13} className="text-ruby" />
            {state.events.length} momentos · {state.memories.length} memórias ·{' '}
            {state.bucket.length} desejos
          </p>
          <p className="flex items-center gap-2">
            <Icon name={hasRemoteAdapter() ? 'Cloud' : 'CloudOff'} size={13} className="text-ruby" />
            {hasRemoteAdapter()
              ? 'Sincronização ativa entre dispositivos.'
              : 'Sincronização entre telemóveis ainda não ligada.'}
          </p>
        </div>

        {state.settings?.demoDataPresent && (
          <Button className="mt-3" full variant="ghost" icon="Eraser" onClick={clearDemo}>
            Apagar dados de demonstração
          </Button>
        )}
        <Button
          className="mt-2 text-[#b23f5e]"
          full
          variant="ghost"
          icon="TriangleAlert"
          onClick={resetAll}
        >
          Recomeçar do zero
        </Button>
      </Card>

      {/* Sobre */}
      <Card className="mt-4 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-blush text-ruby">
          <Icon name="Heart" size={22} className="fill-ruby/20" />
        </div>
        <p className="mt-2 font-display text-[17px] text-ink">Our Moments</p>
        <p className="text-[12.5px] text-ink-soft">Cada momento juntos merece ser especial.</p>
        <p className="mt-2 text-[11.5px] text-ink-soft/70">
          Funciona offline · Instalável no telemóvel
        </p>
      </Card>

      <LoveNote className="mt-6 mb-2">Esta app fica exatamente como vocês quiserem.</LoveNote>

      <ImportantDateSheet open={dateSheet} onClose={() => setDateSheet(false)} />
      <RoutineSlotSheet
        open={Boolean(slotSheet)}
        initial={slotSheet}
        onClose={() => setSlotSheet(null)}
      />
    </Page>
  )
}

function ImportantDateSheet({ open, onClose }) {
  const { actions, notify } = useApp()
  const [form, setForm] = useState({ title: '', date: todayKey() })

  const save = () => {
    if (!form.title.trim()) {
      notify('Dá um nome a esta data.', { tone: 'error' })
      return
    }
    actions.addImportantDate({ title: form.title.trim(), date: form.date })
    setForm({ title: '', date: todayKey() })
    notify('Data guardada ❤')
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title="Nova data importante"
      subtitle="Aniversários, primeiras vezes, o que for vosso."
      size="sm"
      footer={
        <Button full icon="Check" onClick={save}>
          Guardar data
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label="Nome" required>
          <Input
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            placeholder="Primeiro beijo, aniversário dela..."
          />
        </Field>
        <Field label="Data">
          <Input
            type="date"
            value={form.date}
            onChange={(e) => setForm((c) => ({ ...c, date: e.target.value }))}
          />
        </Field>
      </div>
    </Sheet>
  )
}

function RoutineSlotSheet({ open, onClose, initial }) {
  const { actions, notify } = useApp()
  const editing = Boolean(initial?.id)
  const [form, setForm] = useState(null)

  useEffect(() => {
    if (!open) {
      setForm(null)
      return
    }
    setForm({
      title: '',
      weekday: 1,
      start: '20:00',
      end: '22:00',
      place: '',
      description: '',
      icon: 'Heart',
      tone: 'rose',
      allDay: false,
      ...initial,
    })
  }, [open, initial])

  if (!form) return null

  const save = () => {
    if (!form.title.trim()) {
      notify('Dá um nome a este bloco.', { tone: 'error' })
      return
    }
    const payload = { ...form, weekday: Number(form.weekday), title: form.title.trim() }
    if (editing) {
      actions.updateRoutineSlot(initial.id, payload)
      notify('Rotina atualizada.')
    } else {
      actions.addRoutineSlot(payload)
      notify('Bloco adicionado à rotina.')
    }
    onClose()
  }

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={editing ? 'Editar bloco' : 'Novo bloco da rotina'}
      subtitle="Repete-se todas as semanas."
      footer={
        <Button full icon="Check" onClick={save}>
          {editing ? 'Guardar' : 'Adicionar'}
        </Button>
      }
    >
      <div className="space-y-3.5">
        <Field label="Nome" required>
          <Input
            value={form.title}
            onChange={(e) => setForm((c) => ({ ...c, title: e.target.value }))}
            placeholder="Buscar no trabalho, noite juntos..."
          />
        </Field>

        <Field label="Dia da semana">
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4, 5, 6, 0].map((day) => (
              <Chip
                key={day}
                active={Number(form.weekday) === day}
                onClick={() => setForm((c) => ({ ...c, weekday: day }))}
              >
                {WEEKDAY_SHORT[day]}
              </Chip>
            ))}
          </div>
        </Field>

        <div className="grid grid-cols-2 gap-3">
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

        <Field label="Local">
          <Input
            value={form.place}
            onChange={(e) => setForm((c) => ({ ...c, place: e.target.value }))}
            placeholder="Casa da mãe dela, casa dos pais dele..."
          />
        </Field>

        <Field label="Descrição">
          <Textarea
            rows={3}
            value={form.description}
            onChange={(e) => setForm((c) => ({ ...c, description: e.target.value }))}
            placeholder="O que costuma acontecer neste bloco."
          />
        </Field>

        <Field label="Ícone">
          <Select
            value={form.icon}
            onChange={(e) => setForm((c) => ({ ...c, icon: e.target.value }))}
          >
            {['Heart', 'Car', 'Moon', 'Sunrise', 'Coffee', 'Utensils', 'Waves', 'Home'].map((icon) => (
              <option key={icon} value={icon}>
                {icon}
              </option>
            ))}
          </Select>
        </Field>
      </div>
    </Sheet>
  )
}
