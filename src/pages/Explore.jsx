/** Descobrir Mindelo — sugestões de encontros e passeios em São Vicente. */

import { useMemo, useState } from 'react'
import { Badge, Button, Card, Chip, CoverArt, Icon, LoveNote, Sheet } from '../components/ui.jsx'
import { Page, PageHeader } from '../components/layout.jsx'
import { EventFormSheet, InfoTile, SearchBar } from '../components/features.jsx'
import { PLACES, PLACE_CATEGORIES } from '../data/places.js'
import { mapsLink, todayKey } from '../lib/utils.js'

export default function Explore() {
  const [category, setCategory] = useState('todos')
  const [query, setQuery] = useState('')
  const [detail, setDetail] = useState(null)
  const [eventForm, setEventForm] = useState(null)

  const results = useMemo(() => {
    const term = query.trim().toLowerCase()
    return PLACES.filter((place) => {
      const inCategory =
        category === 'todos' || place.category === category || place.tags?.includes(category)
      if (!inCategory) return false
      if (!term) return true
      return (
        place.name.toLowerCase().includes(term) ||
        place.description.toLowerCase().includes(term) ||
        place.experience.toLowerCase().includes(term)
      )
    })
  }, [category, query])

  return (
    <Page>
      <PageHeader
        title="Explorar Mindelo"
        subtitle="Lugares de São Vicente que dão bons encontros."
        icon="MapPin"
      />

      <SearchBar value={query} onChange={setQuery} placeholder="Procurar lugar ou experiência..." />

      <div className="-mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1 no-scrollbar">
        <Chip active={category === 'todos'} onClick={() => setCategory('todos')}>
          Todos
        </Chip>
        {PLACE_CATEGORIES.map((cat) => (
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

      <p className="mt-4 flex items-start gap-2.5 rounded-2xl border border-line bg-white px-4 py-3 text-[12px] leading-relaxed text-ink-soft">
        <Icon name="Info" size={14} className="mt-0.5 shrink-0 text-ruby" />
        <span>
          Preços, horários e serviços não estão confirmados nesta app. Confirmem sempre antes de ir —
          aqui ficam só as ideias e os sítios.
        </span>
      </p>

      <section className="mt-4 space-y-3">
        {results.map((place) => (
          <article key={place.id} className="card overflow-hidden p-0">
            <button
              type="button"
              onClick={() => setDetail(place)}
              className="press block w-full text-left"
            >
              <div className="relative">
                <CoverArt art={place.art} icon={place.icon} size="md" />
                <span className="absolute left-3 top-3">
                  <Badge className="bg-white/90 backdrop-blur">{place.experience}</Badge>
                </span>
              </div>
              <div className="p-4">
                <h3 className="font-display text-[17px] leading-snug text-ink">{place.name}</h3>
                <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-ink-soft">
                  {place.description}
                </p>
                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  <Badge
                    icon={place.cost.status === 'free' ? 'BadgeCheck' : 'CircleHelp'}
                    tone={place.cost.status === 'free' ? 'mint' : 'amber'}
                  >
                    {place.cost.label}
                  </Badge>
                  <Badge icon="Clock">{place.bestTime}</Badge>
                </div>
              </div>
            </button>
          </article>
        ))}

        {results.length === 0 && (
          <Card className="py-10 text-center">
            <Icon name="SearchX" size={24} className="mx-auto text-rose" />
            <p className="mt-2 font-display text-[16px] text-ink">Nenhum lugar encontrado</p>
            <p className="mt-1 text-[13px] text-ink-soft">Experimentem outra categoria.</p>
          </Card>
        )}
      </section>

      <LoveNote className="mt-7 mb-2">A ilha é pequena, mas dá para uma vida de encontros.</LoveNote>

      <PlaceSheet
        place={detail}
        open={Boolean(detail)}
        onClose={() => setDetail(null)}
        onPlan={(place) => {
          setDetail(null)
          setEventForm({
            title: `Encontro em ${place.name}`,
            dateKey: todayKey(),
            place: place.name,
            type: 'encontro',
            notes: place.suggestion,
          })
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

function PlaceSheet({ place, open, onClose, onPlan }) {
  if (!place) return null

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={place.name}
      subtitle={place.experience}
      footer={
        <div className="flex gap-2.5">
          <Button
            variant="outline"
            icon="Map"
            onClick={() => window.open(mapsLink(place.mapsQuery), '_blank', 'noopener')}
          >
            Mapa
          </Button>
          <Button full icon="CalendarPlus" onClick={() => onPlan(place)}>
            Planear encontro aqui
          </Button>
        </div>
      }
    >
      <div className="overflow-hidden rounded-3xl">
        <CoverArt art={place.art} icon={place.icon} size="lg" />
      </div>

      <p className="mt-4 text-[14px] leading-relaxed text-ink">{place.description}</p>

      <div className="mt-4 grid grid-cols-2 gap-2.5">
        <InfoTile icon="Compass" label="Tipo" value={place.experience} />
        <InfoTile icon="Clock" label="Melhor altura" value={place.bestTime} />
        <InfoTile icon="Wallet" label="Custo" value={place.cost.label} />
        <InfoTile icon="MapPin" label="Onde" value="São Vicente" />
      </div>

      <Card className="mt-4 bg-gradient-to-br from-blush to-[#fff3f6]">
        <span className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-[#b2415f]">
          <Icon name="Heart" size={12} />
          Sugestão para o casal
        </span>
        <p className="mt-2 text-[14px] leading-relaxed text-ink">{place.suggestion}</p>
      </Card>

      {place.cost.status !== 'free' && (
        <p className="mt-3 flex items-start gap-2 rounded-2xl bg-[#FDF0E0] p-3 text-[12px] leading-relaxed text-[#8a5c22]">
          <Icon name="TriangleAlert" size={14} className="mt-0.5 shrink-0" />
          Os custos deste lugar não estão confirmados. Verifiquem antes de ir.
        </p>
      )}
    </Sheet>
  )
}
