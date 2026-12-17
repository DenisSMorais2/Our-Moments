/** Estrutura de navegação: barra inferior, cabeçalhos e contentor de página. */

import { Icon } from './ui.jsx'
import { cx } from '../lib/utils.js'
import { navigate } from '../state/router.js'

export const NAV_ITEMS = [
  { path: '/', label: 'Início', icon: 'House' },
  { path: '/agenda', label: 'Agenda', icon: 'CalendarDays' },
  { path: '/atividades', label: 'Atividades', icon: 'Sparkles' },
  { path: '/explorar', label: 'Explorar', icon: 'MapPin' },
  { path: '/nos', label: 'Nós', icon: 'Heart' },
]

export function BottomNav({ path }) {
  const isActive = (item) =>
    item.path === '/' ? path === '/' : path === item.path || path.startsWith(`${item.path}/`)

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/92 backdrop-blur-xl safe-bottom">
      <ul className="mx-auto flex max-w-lg items-stretch">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item)
          return (
            <li key={item.path} className="flex-1">
              <button
                type="button"
                onClick={() => navigate(item.path)}
                aria-current={active ? 'page' : undefined}
                className="press relative flex w-full flex-col items-center gap-1 pt-2.5 pb-2"
              >
                <span
                  className={cx(
                    'flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-300',
                    active ? 'bg-blush' : 'bg-transparent',
                  )}
                >
                  <Icon
                    name={item.icon}
                    size={20}
                    strokeWidth={active ? 2.1 : 1.7}
                    className={cx('transition-colors', active ? 'text-ruby' : 'text-ink-soft/70')}
                  />
                </span>
                <span
                  className={cx(
                    'text-[10.5px] font-semibold tracking-tight transition-colors',
                    active ? 'text-ruby' : 'text-ink-soft/70',
                  )}
                >
                  {item.label}
                </span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function Page({ children, className }) {
  return (
    <main className={cx('mx-auto w-full max-w-lg px-4 pb-28 pt-2', className)}>{children}</main>
  )
}

export function PageHeader({ title, subtitle, icon, back, action, accent = true }) {
  return (
    <header className="mb-4 pt-3">
      <div className="flex items-start gap-3">
        {back && (
          <button
            type="button"
            onClick={() => (typeof back === 'string' ? navigate(back) : window.history.back())}
            aria-label="Voltar"
            className="press mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink-soft"
          >
            <Icon name="ChevronLeft" size={20} />
          </button>
        )}
        <div className="min-w-0 flex-1">
          <h1 className="flex items-center gap-2 font-display text-[26px] leading-tight text-ink">
            {icon && accent && (
              <span className="flex h-9 w-9 items-center justify-center rounded-2xl bg-blush text-ruby">
                <Icon name={icon} size={18} />
              </span>
            )}
            {title}
          </h1>
          {subtitle && <p className="mt-1.5 text-[13.5px] leading-snug text-ink-soft">{subtitle}</p>}
        </div>
        {action}
      </div>
    </header>
  )
}

/** Cartão de atalho usado no hub "Nós". */
export function TileLink({ icon, title, description, to, tint = '#D95D78', soft = '#FDE9EF', badge }) {
  return (
    <button
      type="button"
      onClick={() => navigate(to)}
      className="press card flex w-full items-center gap-3.5 p-3.5 text-left hover:shadow-lift"
    >
      <span
        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl"
        style={{ backgroundColor: soft, color: tint }}
      >
        <Icon name={icon} size={21} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-[15px] font-semibold text-ink">{title}</span>
          {badge}
        </span>
        <span className="mt-0.5 block text-[12.5px] leading-snug text-ink-soft">{description}</span>
      </span>
      <Icon name="ChevronRight" size={18} className="shrink-0 text-ink-soft/50" />
    </button>
  )
}
