/** Desafios do Casal — pontos, níveis e conquistas. */

import { useMemo, useState } from 'react'
import { Badge, Button, Card, Chip, Icon, LoveNote, SectionTitle } from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { useApp } from '../state/AppContext.jsx'
import {
  CHALLENGES,
  CHALLENGE_POINTS,
  DIFFICULTY_LABEL,
  FREQUENCIES,
  LEVELS,
} from '../data/challenges.js'
import { cx, formatShort } from '../lib/utils.js'

const DIFFICULTY_TONE = { simples: 'mint', medio: 'amber', especial: 'rose' }

export default function Challenges() {
  const { state, derived, actions, notify, confirm } = useApp()
  const [frequency, setFrequency] = useState('todos')

  const completedCount = state.challenges.completions.length

  const list = useMemo(
    () =>
      frequency === 'todos' ? CHALLENGES : CHALLENGES.filter((c) => c.frequency === frequency),
    [frequency],
  )

  const isActive = (id) => state.challenges.active.includes(id)

  const complete = (challenge) => {
    actions.completeChallenge(challenge)
    notify(`+${CHALLENGE_POINTS[challenge.difficulty]} pontos. Muito bem ❤`, { icon: 'Trophy' })
  }

  const undo = async (completion) => {
    const ok = await confirm({
      title: 'Anular este desafio?',
      message: 'Os pontos voltam atrás.',
      confirmLabel: 'Anular',
      icon: 'Undo2',
    })
    if (!ok) return
    actions.undoCompletion(completion.id)
    notify('Desafio anulado.')
  }

  return (
    <Page>
      <PageHeader
        title="Desafios do Casal"
        subtitle="Pequenas missões que mantêm a relação em movimento."
        icon="Trophy"
        back="/nos"
      />

      {/* Nível e pontos */}
      <Card className="overflow-hidden p-0">
        <div className="bg-gradient-to-br from-[#E0A33F] to-[#D95D78] px-5 py-5 text-white">
          <div className="flex items-end justify-between gap-3">
            <div>
              <p className="text-[11.5px] font-semibold uppercase tracking-[0.14em] text-white/85">
                Pontos do casal
              </p>
              <p className="mt-1 font-display text-[34px] leading-none">{derived.points}</p>
            </div>
            <div className="text-right">
              <span className="flex items-center justify-end gap-1.5 text-[13px] font-semibold">
                <Icon name={derived.level.current.icon} size={15} />
                {derived.level.current.name}
              </span>
              <p className="mt-1 text-[12px] text-white/85">
                {derived.level.next
                  ? `faltam ${derived.level.toNext} para ${derived.level.next.name}`
                  : 'nível máximo'}
              </p>
            </div>
          </div>
          <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-white/25">
            <div
              className="h-full rounded-full bg-white transition-[width] duration-700"
              style={{ width: `${derived.level.progress * 100}%` }}
            />
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-line">
          <MiniStat value={completedCount} label={completedCount === 1 ? 'concluído' : 'concluídos'} />
          <MiniStat
            value={state.challenges.active.length}
            label={state.challenges.active.length === 1 ? 'ativo' : 'ativos'}
          />
          <MiniStat
            value={derived.unlockedCount}
            label={derived.unlockedCount === 1 ? 'conquista' : 'conquistas'}
          />
        </div>
      </Card>

      {/* Desafios ativos */}
      {state.challenges.active.length > 0 && (
        <section className="mt-6">
          <SectionTitle title="A decorrer" icon="Flame" subtitle="Desafios que aceitaram." />
          <div className="space-y-2.5">
            {state.challenges.active.map((id) => {
              const challenge = CHALLENGES.find((c) => c.id === id)
              if (!challenge) return null
              return (
                <Card key={id} className="flex items-center gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush text-ruby">
                    <Icon name={challenge.icon} size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[14px] font-semibold leading-snug text-ink">
                      {challenge.title}
                    </p>
                    <p className="mt-0.5 text-[12px] text-ink-soft">
                      +{CHALLENGE_POINTS[challenge.difficulty]} pontos
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-1.5">
                    <Button size="sm" icon="Check" onClick={() => complete(challenge)}>
                      Feito
                    </Button>
                    <button
                      type="button"
                      aria-label="Desistir"
                      onClick={() => {
                        actions.abandonChallenge(id)
                        notify('Desafio arquivado. Fica para outra altura.')
                      }}
                      className="press flex h-9 w-9 items-center justify-center rounded-xl border border-line text-ink-soft"
                    >
                      <Icon name="X" size={15} />
                    </button>
                  </div>
                </Card>
              )
            })}
          </div>
        </section>
      )}

      {/* Catálogo */}
      <section className="mt-6">
        <SectionTitle title="Escolher um desafio" icon="Target" />
        <div className="-mx-4 mb-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
          <Chip active={frequency === 'todos'} onClick={() => setFrequency('todos')}>
            Todos
          </Chip>
          {FREQUENCIES.map((freq) => (
            <Chip
              key={freq.id}
              icon={freq.icon}
              active={frequency === freq.id}
              onClick={() => setFrequency(freq.id)}
            >
              {freq.label}
            </Chip>
          ))}
        </div>

        <div className="space-y-2.5">
          {list.map((challenge) => {
            const active = isActive(challenge.id)
            const times = state.challenges.completions.filter(
              (c) => c.challengeId === challenge.id,
            ).length
            return (
              <Card key={challenge.id} className={cx('transition', active && 'border-rose')}>
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#f7f1f3] text-ruby">
                    <Icon name={challenge.icon} size={19} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-[14.5px] font-semibold leading-snug text-ink">
                        {challenge.title}
                      </h3>
                      <Badge tone={DIFFICULTY_TONE[challenge.difficulty]}>
                        {DIFFICULTY_LABEL[challenge.difficulty]} ·{' '}
                        {CHALLENGE_POINTS[challenge.difficulty]} pts
                      </Badge>
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-ink-soft">
                      {challenge.description}
                    </p>
                    {times > 0 && (
                      <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-ruby">
                        <Icon name="CircleCheckBig" size={11} />
                        Já concluído {times}x
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-3 flex gap-2.5">
                  {active ? (
                    <Button full size="sm" icon="Check" onClick={() => complete(challenge)}>
                      Marcar como feito
                    </Button>
                  ) : (
                    <>
                      <Button
                        full
                        size="sm"
                        variant="outline"
                        icon="Plus"
                        onClick={() => {
                          actions.acceptChallenge(challenge.id)
                          notify('Desafio aceite. Boa sorte ❤')
                        }}
                      >
                        Aceitar
                      </Button>
                      <Button size="sm" variant="soft" icon="Check" onClick={() => complete(challenge)}>
                        Já fizemos
                      </Button>
                    </>
                  )}
                </div>
              </Card>
            )
          })}
        </div>
      </section>

      {/* Conquistas */}
      <section className="mt-7">
        <SectionTitle
          title="Conquistas"
          subtitle={`${derived.unlockedCount} de ${derived.achievements.length} desbloqueadas.`}
          icon="Medal"
        />
        <div className="grid grid-cols-2 gap-2.5">
          {derived.achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={cx(
                'card p-3.5 transition',
                achievement.unlocked ? 'border-rose bg-gradient-to-br from-white to-[#fff5f8]' : 'opacity-60',
              )}
            >
              <span
                className={cx(
                  'flex h-9 w-9 items-center justify-center rounded-2xl',
                  achievement.unlocked ? 'bg-blush text-ruby' : 'bg-[#f2eff0] text-ink-soft/60',
                )}
              >
                <Icon name={achievement.unlocked ? achievement.icon : 'Lock'} size={17} />
              </span>
              <p className="mt-2 text-[13px] font-semibold leading-snug text-ink">
                {achievement.name}
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-ink-soft">
                {achievement.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Níveis */}
      <section className="mt-7">
        <SectionTitle title="Níveis" icon="TrendingUp" />
        <Card className="space-y-3">
          {LEVELS.map((level, index) => {
            const reached = derived.points >= level.min
            return (
              <div key={level.name} className="flex items-center gap-3">
                <span
                  className={cx(
                    'flex h-9 w-9 shrink-0 items-center justify-center rounded-full',
                    reached ? 'bg-ruby text-white' : 'bg-[#f3eff1] text-ink-soft/60',
                  )}
                >
                  <Icon name={level.icon} size={16} />
                </span>
                <div className="min-w-0 flex-1">
                  <p className={cx('text-[13.5px] font-semibold', reached ? 'text-ink' : 'text-ink-soft')}>
                    {level.name}
                  </p>
                  <p className="text-[11.5px] text-ink-soft">a partir de {level.min} pontos</p>
                </div>
                {index === derived.level.index && <Badge tone="rose">atual</Badge>}
              </div>
            )
          })}
        </Card>
      </section>

      {/* Histórico */}
      {completedCount > 0 && (
        <section className="mt-7">
          <SectionTitle title="Histórico" icon="History" />
          <Card className="divide-y divide-line p-0">
            {state.challenges.completions.slice(0, 12).map((completion) => {
              const challenge = CHALLENGES.find((c) => c.id === completion.challengeId)
              return (
                <div key={completion.id} className="flex items-center gap-3 px-4 py-3">
                  <Icon name="CircleCheckBig" size={16} className="shrink-0 text-ruby" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[13.5px] font-semibold text-ink">
                      {challenge?.title || 'Desafio'}
                    </p>
                    <p className="text-[11.5px] text-ink-soft">{formatShort(completion.dateKey)}</p>
                  </div>
                  <span className="shrink-0 text-[12.5px] font-bold text-ruby">
                    +{completion.points}
                  </span>
                  <button
                    type="button"
                    aria-label="Anular"
                    onClick={() => undo(completion)}
                    className="press shrink-0 text-ink-soft/60 hover:text-ruby"
                  >
                    <Icon name="Undo2" size={15} />
                  </button>
                </div>
              )
            })}
          </Card>
        </section>
      )}

      <LoveNote className="mt-7 mb-2">Os pontos são uma desculpa. A desculpa funciona.</LoveNote>
    </Page>
  )
}

function MiniStat({ value, label }) {
  return (
    <div className="px-3 py-3.5 text-center">
      <p className="font-display text-[19px] leading-none text-ink">{value}</p>
      <p className="mt-1 text-[11.5px] text-ink-soft">{label}</p>
    </div>
  )
}
