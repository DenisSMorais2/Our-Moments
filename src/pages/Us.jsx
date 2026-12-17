/** Nós ❤️ — o hub com tudo o que não cabe na barra inferior. */

import { Badge, Card, Icon, LoveNote, ProgressBar } from '../components/ui.jsx'
import { Page, PageHeader, TileLink } from '../components/layout.jsx'
import { useApp } from '../state/AppContext.jsx'
import { formatFull } from '../lib/utils.js'

export default function Us() {
  const { state, derived } = useApp()
  const { profile } = state
  const names = [profile.boyfriendName, profile.girlfriendName].filter(Boolean)

  return (
    <Page>
      <PageHeader title="Nós" subtitle="O vosso pequeno universo, todo num sítio." icon="Heart" />

      {/* Cartão do casal */}
      <Card className="overflow-hidden p-0">
        <div className="relative bg-gradient-to-br from-ruby to-rose px-5 pb-5 pt-6 text-white">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-full bg-white/25 ring-2 ring-white/40">
              {profile.photo ? (
                <img src={profile.photo} alt="" className="h-full w-full object-cover" />
              ) : (
                <Icon name="Heart" size={26} className="fill-white/70 text-white" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="truncate font-display text-[22px] leading-tight">
                {names.length === 2 ? `${names[0]} & ${names[1]}` : 'O nosso casal'}
              </h2>
              <p className="mt-0.5 text-[12.5px] text-white/85">
                {profile.startDate
                  ? `Juntos desde ${formatFull(profile.startDate)}`
                  : 'Definam a data de início no perfil'}
              </p>
            </div>
          </div>
          {profile.phrase && (
            <p className="mt-4 rounded-2xl bg-white/15 px-4 py-3 text-center font-display text-[14px] italic leading-relaxed">
              “{profile.phrase}”
            </p>
          )}
        </div>

        <div className="grid grid-cols-3 divide-x divide-line">
          <Stat value={derived.daysTogether ?? '—'} label="dias" />
          <Stat value={derived.points} label="pontos" />
          <Stat value={derived.momentsDone} label="momentos" />
        </div>
      </Card>

      {/* Nível */}
      <Card className="mt-3">
        <div className="flex items-center justify-between gap-3">
          <span className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-blush text-ruby">
              <Icon name={derived.level.current.icon} size={19} />
            </span>
            <span>
              <span className="block text-[14px] font-semibold text-ink">
                {derived.level.current.name}
              </span>
              <span className="block text-[12px] text-ink-soft">
                {derived.level.next
                  ? `${derived.level.toNext} pontos para ${derived.level.next.name}`
                  : 'Nível máximo alcançado'}
              </span>
            </span>
          </span>
          <Badge tone="rose" icon="Trophy">
            {derived.unlockedCount} {derived.unlockedCount === 1 ? 'conquista' : 'conquistas'}
          </Badge>
        </div>
        <ProgressBar className="mt-3" value={derived.level.progress} />
      </Card>

      {/* Atalhos */}
      <section className="mt-5 space-y-2.5">
        <TileLink
          to="/nos/roleta"
          icon="Dices"
          title="Roleta do Amor"
          description="Uma atividade à sorte, para acabar com a indecisão."
          tint="#C2538F"
          soft="#FAE7F2"
        />
        <TileLink
          to="/nos/desafios"
          icon="Trophy"
          title="Desafios do Casal"
          description="Diários, semanais e mensais — com pontos e níveis."
          tint="#E0A33F"
          soft="#FDF0E0"
          badge={
            state.challenges.active.length ? (
              <Badge tone="amber">{state.challenges.active.length} ativos</Badge>
            ) : null
          }
        />
        <TileLink
          to="/nos/historia"
          icon="Album"
          title="Nossa História"
          description="O diário do relacionamento, com fotografias e datas."
          tint="#B06A4C"
          soft="#F7E3D9"
          badge={
            state.memories.length ? <Badge tone="neutral">{state.memories.length}</Badge> : null
          }
        />
        <TileLink
          to="/nos/desejos"
          icon="ListChecks"
          title="Lista de Desejos"
          description={`${derived.bucketDone} de ${derived.bucketTotal} já realizados.`}
          tint="#3F8F7E"
          soft="#E4F3EF"
          badge={<Badge tone="mint">{derived.bucketPercent}%</Badge>}
        />
        <TileLink
          to="/nos/surpresas"
          icon="Gift"
          title="Planeador de Surpresas"
          description="Organizar um encontro e manter os detalhes escondidos."
          tint="#D95D78"
          soft="#FDE9EF"
          badge={
            state.surprises.filter((s) => !s.revealed).length ? (
              <Badge tone="rose">a caminho</Badge>
            ) : null
          }
        />
        <TileLink
          to="/nos/perfil"
          icon="Settings"
          title="Perfil do Casal"
          description="Nomes, datas, rotina, orçamento e cópia de segurança."
          tint="#6C6572"
          soft="#F2EFF1"
        />
      </section>

      <LoveNote className="mt-7 mb-2">
        Tudo o que está aqui fica guardado só neste telemóvel.
      </LoveNote>
    </Page>
  )
}

function Stat({ value, label }) {
  return (
    <div className="px-3 py-3.5 text-center">
      <p className="font-display text-[20px] leading-none text-ink">{value}</p>
      <p className="mt-1 text-[11.5px] text-ink-soft">{label}</p>
    </div>
  )
}
