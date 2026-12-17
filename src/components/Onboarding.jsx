/** Primeira utilização: três passos simples para a app ficar vossa. */

import { useState } from 'react'
import { Button, Field, Icon, Input, Sheet, Textarea } from './ui.jsx'
import { PhotoPicker } from './features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { todayKey } from '../lib/utils.js'

export default function Onboarding() {
  const { showOnboarding, closeOnboarding, actions, notify } = useApp()
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    boyfriendName: '',
    girlfriendName: '',
    startDate: '',
    phrase: 'Cada momento juntos merece ser especial.',
    photo: null,
  })

  if (!showOnboarding) return null

  const finish = () => {
    actions.completeOnboarding({
      ...form,
      startDate: form.startDate || null,
    })
    closeOnboarding()
    notify('Bem-vindos ao vosso espaço ❤', { icon: 'Heart' })
  }

  const skip = () => {
    actions.skipOnboarding()
    closeOnboarding()
  }

  const steps = [
    {
      icon: 'Heart',
      title: 'Bem-vindos ao Our Moments',
      subtitle: 'Cada momento juntos merece ser especial.',
      body: (
        <div className="space-y-3 text-[13.5px] leading-relaxed text-ink-soft">
          <p>
            Esta é a vossa app: a agenda da semana, ideias de encontros, lugares do Mindelo,
            desafios, memórias e a lista do que ainda querem fazer.
          </p>
          <p>
            Tudo fica guardado neste telemóvel — sem contas, sem palavras-passe, só vocês os dois.
          </p>
        </div>
      ),
    },
    {
      icon: 'Users',
      title: 'Como vos chamamos?',
      subtitle: 'Os nomes aparecem no início da app.',
      body: (
        <div className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <Field label="Namorado">
              <Input
                value={form.boyfriendName}
                onChange={(e) => setForm((c) => ({ ...c, boyfriendName: e.target.value }))}
                placeholder="Nome"
              />
            </Field>
            <Field label="Namorada">
              <Input
                value={form.girlfriendName}
                onChange={(e) => setForm((c) => ({ ...c, girlfriendName: e.target.value }))}
                placeholder="Nome"
              />
            </Field>
          </div>
          <PhotoPicker
            round
            label="Fotografia do casal"
            value={form.photo}
            onChange={(photo) => setForm((c) => ({ ...c, photo }))}
          />
        </div>
      ),
    },
    {
      icon: 'CalendarHeart',
      title: 'Quando começou tudo?',
      subtitle: 'A partir daí contamos os vossos dias.',
      body: (
        <div className="space-y-3.5">
          <Field label="Início do relacionamento" hint="Podem mudar isto a qualquer momento.">
            <Input
              type="date"
              max={todayKey()}
              value={form.startDate}
              onChange={(e) => setForm((c) => ({ ...c, startDate: e.target.value }))}
            />
          </Field>
          <Field label="Uma frase vossa">
            <Textarea
              rows={2}
              value={form.phrase}
              onChange={(e) => setForm((c) => ({ ...c, phrase: e.target.value }))}
            />
          </Field>
        </div>
      ),
    },
  ]

  const current = steps[step]
  const last = step === steps.length - 1

  return (
    <Sheet open onClose={skip} title={current.title} subtitle={current.subtitle}>
      <div className="mb-4 flex items-center gap-1.5">
        {steps.map((_, index) => (
          <span
            key={index}
            className={`h-1.5 flex-1 rounded-full transition-colors ${
              index <= step ? 'bg-ruby' : 'bg-[#eddfe4]'
            }`}
          />
        ))}
      </div>

      <div className="mb-4 flex justify-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blush text-ruby animate-float">
          <Icon name={current.icon} size={28} />
        </span>
      </div>

      {current.body}

      <div className="mt-6 flex gap-2.5">
        {step > 0 && (
          <Button variant="outline" icon="ChevronLeft" onClick={() => setStep((s) => s - 1)}>
            Voltar
          </Button>
        )}
        <Button
          full
          icon={last ? 'Check' : undefined}
          iconRight={last ? undefined : 'ChevronRight'}
          onClick={() => (last ? finish() : setStep((s) => s + 1))}
        >
          {last ? 'Começar' : 'Continuar'}
        </Button>
      </div>

      <button
        type="button"
        onClick={skip}
        className="press mt-3 w-full text-center text-[12.5px] font-semibold text-ink-soft"
      >
        Configurar mais tarde
      </button>
    </Sheet>
  )
}
