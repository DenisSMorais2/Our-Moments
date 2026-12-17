/** Explorador de Atividades — a biblioteca completa, com filtros e favoritos. */

import { useMemo, useState } from 'react'
import { Button, Chip, EmptyState, Icon, LoveNote } from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import {
  ActivityCard,
  ActivityDetailSheet,
  EventFormSheet,
  SearchBar,
  eventFromActivity,
  useFilteredActivities,
} from '../components/features.jsx'
import { useApp } from '../state/AppContext.jsx'
import { navigate } from '../state/router.js'
import { ACTIVITIES, CATEGORIES } from '../data/activities.js'
import { todayKey } from '../lib/utils.js'

export default function Activities() {
  const { state } = useApp()
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('todas')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [detail, setDetail] = useState(null)
  const [eventForm, setEventForm] = useState(null)

  const results = useFilteredActivities({
    query,
    category,
    onlyFavorites,
    favorites: state.favorites,
  })

  const counts = useMemo(() => {
    const map = { todas: ACTIVITIES.length }
    CATEGORIES.forEach((cat) => {
      map[cat.id] = ACTIVITIES.filter((a) => a.category === cat.id).length
    })
    return map
  }, [])

  return (
    <Page>
      <PageHeader
        title="Atividades"
        subtitle={`${ACTIVITIES.length} ideias organizadas por categoria, prontas a marcar.`}
        icon="Sparkles"
        action={
          <button
            type="button"
            onClick={() => navigate('/nos/roleta')}
            aria-label="Roleta do Amor"
            className="press flex h-11 w-11 items-center justify-center rounded-2xl bg-blush text-ruby"
          >
            <Icon name="Dices" size={20} />
          </button>
        }
      />

      <SearchBar value={query} onChange={setQuery} placeholder="Procurar atividade, lugar..." />

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        <Chip active={category === 'todas'} onClick={() => setCategory('todas')} count={counts.todas}>
          Todas
        </Chip>
        {CATEGORIES.map((cat) => (
          <Chip
            key={cat.id}
            icon={cat.icon}
            active={category === cat.id}
            tint={cat.tint}
            count={counts[cat.id]}
            onClick={() => setCategory(cat.id)}
          >
            {cat.label}
          </Chip>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOnlyFavorites((value) => !value)}
          className={`press inline-flex items-center gap-1.5 rounded-full border px-3.5 h-9 text-[13px] font-semibold ${
            onlyFavorites
              ? 'border-ruby bg-ruby text-white'
              : 'border-line bg-white text-ink-soft'
          }`}
        >
          <Icon name="Heart" size={14} className={onlyFavorites ? 'fill-white' : ''} />
          Favoritas
          <span className="text-[11px] opacity-70">{state.favorites.length}</span>
        </button>
        <span className="text-[12.5px] text-ink-soft">
          {results.length} {results.length === 1 ? 'resultado' : 'resultados'}
        </span>
      </div>

      {category !== 'todas' && (
        <p className="mt-3 rounded-2xl bg-blush/40 px-4 py-3 text-[12.5px] leading-relaxed text-ink-soft">
          {CATEGORIES.find((c) => c.id === category)?.description}
        </p>
      )}

      <section className="mt-4">
        {results.length === 0 ? (
          <EmptyState
            icon="SearchX"
            title="Nada encontrado"
            message={
              onlyFavorites
                ? 'Ainda não guardaram favoritos. Toquem no coração das atividades que querem repetir.'
                : 'Experimentem outra palavra ou outra categoria.'
            }
            action={
              <Button
                variant="outline"
                icon="RotateCcw"
                onClick={() => {
                  setQuery('')
                  setCategory('todas')
                  setOnlyFavorites(false)
                }}
              >
                Limpar filtros
              </Button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {results.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} onOpen={setDetail} />
            ))}
          </div>
        )}
      </section>

      <LoveNote className="mt-7 mb-2">Escolham uma. Qualquer uma. O importante é fazer.</LoveNote>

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
