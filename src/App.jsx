/** Casca da aplicação: rotas, navegação e camadas globais. */

import { ConfirmDialog, ToastStack } from './components/ui.jsx'
import { BottomNav } from './components/layout.jsx'
import Onboarding from './components/Onboarding.jsx'
import InstallPrompt from './components/InstallPrompt.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Agenda from './pages/Agenda.jsx'
import Activities from './pages/Activities.jsx'
import Explore from './pages/Explore.jsx'
import Us from './pages/Us.jsx'
import Roulette from './pages/Roulette.jsx'
import Challenges from './pages/Challenges.jsx'
import Story from './pages/Story.jsx'
import BucketList from './pages/BucketList.jsx'
import Surprises from './pages/Surprises.jsx'
import Profile from './pages/Profile.jsx'
import { useApp } from './state/AppContext.jsx'
import { useRoute } from './state/router.js'

const ROUTES = {
  '/': Dashboard,
  '/agenda': Agenda,
  '/atividades': Activities,
  '/explorar': Explore,
  '/nos': Us,
  '/nos/roleta': Roulette,
  '/nos/desafios': Challenges,
  '/nos/historia': Story,
  '/nos/desejos': BucketList,
  '/nos/surpresas': Surprises,
  '/nos/perfil': Profile,
}

export default function App() {
  const { path, query } = useRoute()
  const { toasts, dismissToast, confirmState, closeConfirm } = useApp()
  const Screen = ROUTES[path] || NotFound

  return (
    <div className="min-h-dvh bg-cream">
      <div key={path} className="animate-[page-in_0.35s_ease-out_both]">
        <Screen query={query} />
      </div>
      <BottomNav path={path} />
      <Onboarding />
      <InstallPrompt />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
      <ConfirmDialog data={confirmState} onClose={closeConfirm} />
    </div>
  )
}

function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-lg flex-col items-center justify-center px-6 pb-28 text-center">
      <p className="font-display text-[22px] text-ink">Esta página não existe</p>
      <p className="mt-1.5 text-[13.5px] text-ink-soft">
        Mas o vosso próximo encontro continua à espera.
      </p>
      <a
        href="#/"
        className="press mt-5 inline-flex h-11 items-center rounded-2xl bg-ruby px-5 text-sm font-semibold text-white"
      >
        Voltar ao início
      </a>
    </main>
  )
}
