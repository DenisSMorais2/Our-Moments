/** Roleta do Amor — sorteia uma atividade e transforma-a em plano. */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Badge, Button, Card, Chip, Icon, LoveNote } from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { ActivityDetailSheet, EventFormSheet, eventFromActivity } from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { ACTIVITIES, CATEGORIES, getCategory } from '../data/activities.js'
import { cx, formatCVE, minutesLabel, todayKey } from '../lib/utils.js'

const SLICES = 8
const SPIN_MS = 3600

const polar = (cx, cy, radius, angleDeg) => {
  const rad = ((angleDeg - 90) * Math.PI) / 180
  return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)]
}

const slicePath = (index) => {
  const start = index * (360 / SLICES)
  const end = start + 360 / SLICES
  const [x1, y1] = polar(100, 100, 96, start)
  const [x2, y2] = polar(100, 100, 96, end)
  return `M100,100 L${x1},${y1} A96,96 0 0,1 ${x2},${y2} Z`
}

const shuffle = (list) => {
  const copy = [...list]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export default function Roulette() {
  const { state, actions, notify } = useApp()
  const [category, setCategory] = useState('todas')
  const [wheel, setWheel] = useState([])
  const [angle, setAngle] = useState(0)
  const [spinning, setSpinning] = useState(false)
  const [result, setResult] = useState(null)
  const [detail, setDetail] = useState(null)
  const [eventForm, setEventForm] = useState(null)
  const timer = useRef(null)

  const pool = useMemo(
    () => (category === 'todas' ? ACTIVITIES : ACTIVITIES.filter((a) => a.category === category)),
    [category],
  )

  const buildWheel = useCallback(() => {
    const source = pool.length >= SLICES ? pool : ACTIVITIES
    const picked = shuffle(source).slice(0, SLICES)
    while (picked.length < SLICES) picked.push(...shuffle(source).slice(0, SLICES - picked.length))
    setWheel(picked)
  }, [pool])

  useEffect(() => {
    buildWheel()
    setResult(null)
  }, [buildWheel])

  useEffect(() => () => clearTimeout(timer.current), [])

  const spin = () => {
    if (spinning || wheel.length < SLICES) return
    setSpinning(true)
    setResult(null)
    actions.registerSpin()

    const index = Math.floor(Math.random() * SLICES)
    const sliceAngle = 360 / SLICES
    const target = 360 * 5 + (360 - (index * sliceAngle + sliceAngle / 2))
    setAngle((current) => current - (current % 360) + target)

    timer.current = setTimeout(() => {
      setSpinning(false)
      setResult(wheel[index])
      if (navigator.vibrate) navigator.vibrate(30)
    }, SPIN_MS + 60)
  }

  const accept = () => {
    actions.registerRouletteAccept()
    notify('Boa escolha. Agora é marcar.', { icon: 'PartyPopper' })
    setEventForm(eventFromActivity(result, todayKey()))
  }

  return (
    <Page>
      <PageHeader
        title="Roleta do Amor"
        subtitle="Quando não conseguem decidir, deixem a sorte decidir."
        icon="Dices"
        back="/nos"
      />

      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        <Chip active={category === 'todas'} onClick={() => setCategory('todas')}>
          Todas
        </Chip>
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat.id}
            icon={cat.icon}
            tint={cat.tint}
            active={category === cat.id}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </Chip>
        ))}
      </div>

      {/* Roleta */}
      <div className="relative mx-auto mt-6 w-full max-w-[320px]">
        <div className="pointer-events-none absolute left-1/2 top-[-6px] z-10 -translate-x-1/2">
          <div
            className="h-0 w-0"
            style={{
              borderLeft: '11px solid transparent',
              borderRight: '11px solid transparent',
              borderTop: '20px solid #343039',
            }}
          />
        </div>

        <div className="rounded-full bg-white p-2.5 shadow-lift">
          <svg
            viewBox="0 0 200 200"
            className="w-full"
            style={{
              transform: `rotate(${angle}deg)`,
              transition: spinning ? `transform ${SPIN_MS}ms cubic-bezier(0.17, 0.85, 0.3, 1)` : 'none',
            }}
          >
            {wheel.map((activity, index) => {
              const cat = getCategory(activity.category)
              const mid = index * (360 / SLICES) + 360 / SLICES / 2
              const [ix, iy] = polar(100, 100, 62, mid)
              return (
                <g key={`${activity.id}-${index}`}>
                  <path
                    d={slicePath(index)}
                    fill={index % 2 === 0 ? cat.soft : '#fff'}
                    stroke="#F1E2E7"
                    strokeWidth="0.8"
                  />
                  <g transform={`translate(${ix}, ${iy}) rotate(${mid})`}>
                    <circle r="15" fill={cat.tint} opacity="0.12" />
                    <foreignObject x="-11" y="-11" width="22" height="22">
                      <div
                        style={{ color: cat.tint }}
                        className="flex h-full w-full items-center justify-center"
                      >
                        <Icon name={activity.icon} size={17} />
                      </div>
                    </foreignObject>
                  </g>
                </g>
              )
            })}
            <circle cx="100" cy="100" r="96" fill="none" stroke="#F1E2E7" strokeWidth="2.5" />
            <circle cx="100" cy="100" r="19" fill="#D95D78" />
            <circle cx="100" cy="100" r="19" fill="none" stroke="#fff" strokeWidth="3" />
          </svg>
        </div>

        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <Icon
            name="Heart"
            size={18}
            className={cx('text-white', spinning ? 'animate-heartbeat' : 'fill-white/40')}
          />
        </div>
      </div>

      <div className="mt-6 flex justify-center">
        <Button
          size="lg"
          icon={spinning ? 'Loader' : 'Dices'}
          disabled={spinning}
          onClick={spin}
          className="px-8"
        >
          {spinning ? 'A girar...' : result ? 'Sortear outra vez' : 'Girar a roleta'}
        </Button>
      </div>

      {/* Resultado */}
      <section className="mt-6">
        {spinning && (
          <p className="text-center text-[13px] text-ink-soft">
            A escolher alguma coisa boa para vocês...
          </p>
        )}

        {result && !spinning && (
          <Card className="animate-pop overflow-hidden p-0">
            <div
              className="px-5 py-4 text-white"
              style={{
                background: `linear-gradient(135deg, ${result.art[0]} 0%, ${result.art[1]} 100%)`,
              }}
            >
              <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white/90">
                <Icon name="Sparkles" size={12} />
                O desafio de hoje
              </span>
              <h2 className="mt-2 font-display text-[22px] leading-tight">{result.name}</h2>
            </div>
            <div className="p-4">
              <p className="text-[13.5px] leading-relaxed text-ink">{result.description}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Badge icon="Clock">{minutesLabel(result.duration)}</Badge>
                <Badge icon="Wallet">
                  {result.cost.max === 0
                    ? 'Gratuito'
                    : `${formatCVE(result.cost.min)} – ${formatCVE(result.cost.max)}`}
                </Badge>
                <Badge icon="MapPin">{result.place}</Badge>
                <Badge icon="ListChecks">Preparação: {result.prep}</Badge>
              </div>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Button icon="Check" onClick={accept}>
                  Aceitamos
                </Button>
                <Button variant="outline" icon="RefreshCw" onClick={spin}>
                  Sortear outra
                </Button>
              </div>
              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Button size="sm" variant="ghost" icon="Info" onClick={() => setDetail(result)}>
                  Ver detalhes
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  icon="CircleCheckBig"
                  onClick={() => {
                    actions.logActivity({ activityId: result.id })
                    notify('Marcada como concluída ❤')
                  }}
                >
                  Já fizemos
                </Button>
              </div>
            </div>
          </Card>
        )}

        {!result && !spinning && (
          <Card className="text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-blush text-ruby animate-float">
              <Icon name="Wand" size={22} />
            </div>
            <p className="mt-3 font-display text-[16px] text-ink">A roleta está pronta</p>
            <p className="mt-1 text-[13px] leading-relaxed text-ink-soft">
              Escolham uma categoria e girem. O que sair, vocês fazem.
            </p>
          </Card>
        )}
      </section>

      <div className="mt-5 flex items-center justify-center gap-5 text-[12px] text-ink-soft">
        <span className="flex items-center gap-1.5">
          <Icon name="RotateCw" size={13} className="text-rose" />
          {state.stats?.rouletteSpins || 0} sorteios
        </span>
        <span className="flex items-center gap-1.5">
          <Icon name="Heart" size={13} className="text-rose" />
          {state.stats?.rouletteAccepted || 0} aceites
        </span>
      </div>

      <LoveNote className="mt-6 mb-2">Deixem a sorte decidir por uma vez.</LoveNote>

      <ActivityDetailSheet
        activity={detail}
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        onSchedule={(activity) => {
          setDetail(null)
          setEventForm(eventFromActivity(activity, todayKey()))
        }}
      />
      <EventFormSheet
        open={Boolean(eventForm)}
        initial={eventForm}
        onClose={() => setEventForm(null)}
      />
    </Page>
  )
}
