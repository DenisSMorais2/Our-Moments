/** Kit de interface da Our Moments: blocos reutilizáveis em toda a app. */

import { useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { getIcon } from './icons.js'
import { cx } from '../lib/utils.js'

/* ---------------- Ícone dinâmico ---------------- */

export function Icon({ name, size = 20, className, strokeWidth = 1.8, ...rest }) {
  const Component = getIcon(name)
  return <Component size={size} strokeWidth={strokeWidth} className={className} {...rest} />
}

/* ---------------- Botões ---------------- */

const BUTTON_VARIANTS = {
  primary:
    'bg-ruby text-white shadow-[0_8px_20px_-10px_rgba(217,93,120,0.9)] hover:bg-[#c94e6a] disabled:bg-[#e9b4c1]',
  soft: 'bg-blush text-[#b2415f] hover:bg-[#f3cedb]',
  ghost: 'bg-transparent text-ink-soft hover:bg-blush/60',
  outline: 'bg-white text-ink border border-line hover:border-rose hover:text-ruby',
  dark: 'bg-ink text-white hover:bg-[#45404c]',
}

const BUTTON_SIZES = {
  sm: 'h-9 px-3.5 text-[13px] gap-1.5 rounded-xl',
  md: 'h-11 px-4 text-sm gap-2 rounded-2xl',
  lg: 'h-13 px-5 text-[15px] gap-2 rounded-2xl',
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon,
  iconRight,
  className,
  full,
  ...rest
}) {
  return (
    <button
      type="button"
      className={cx(
        'press inline-flex items-center justify-center font-semibold disabled:opacity-60 disabled:cursor-not-allowed',
        BUTTON_VARIANTS[variant],
        BUTTON_SIZES[size],
        full && 'w-full',
        className,
      )}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 15 : 17} />}
    </button>
  )
}

export function IconButton({ icon, label, className, tone = 'ghost', size = 38, ...rest }) {
  const tones = {
    ghost: 'bg-white/80 text-ink-soft hover:text-ruby border border-line',
    solid: 'bg-ruby text-white',
    soft: 'bg-blush text-[#b2415f]',
    plain: 'bg-transparent text-ink-soft hover:text-ruby',
  }
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      style={{ width: size, height: size }}
      className={cx(
        'press inline-flex items-center justify-center rounded-full shrink-0',
        tones[tone],
        className,
      )}
      {...rest}
    >
      <Icon name={icon} size={Math.round(size * 0.46)} />
    </button>
  )
}

/* ---------------- Contentores ---------------- */

export function Card({ children, className, as: Tag = 'div', ...rest }) {
  return (
    <Tag className={cx('card p-4', className)} {...rest}>
      {children}
    </Tag>
  )
}

export function SectionTitle({ title, subtitle, action, icon, className }) {
  return (
    <div className={cx('flex items-end justify-between gap-3 mb-3', className)}>
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 font-display text-[19px] leading-tight text-ink">
          {icon && <Icon name={icon} size={18} className="text-ruby" />}
          {title}
        </h2>
        {subtitle && <p className="mt-1 text-[13px] text-ink-soft leading-snug">{subtitle}</p>}
      </div>
      {action}
    </div>
  )
}

export function Chip({ children, active, onClick, tint, icon, className, count }) {
  const style = active && tint ? { backgroundColor: tint, borderColor: tint } : undefined
  return (
    <button
      type="button"
      onClick={onClick}
      style={style}
      className={cx(
        'press inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 h-9 text-[13px] font-semibold',
        active
          ? 'bg-ruby border-ruby text-white'
          : 'bg-white border-line text-ink-soft hover:border-rose hover:text-ruby',
        className,
      )}
    >
      {icon && <Icon name={icon} size={14} />}
      {children}
      {count != null && (
        <span className={cx('text-[11px] font-bold', active ? 'text-white/80' : 'text-ink-soft/70')}>
          {count}
        </span>
      )}
    </button>
  )
}

export function Badge({ children, tone = 'neutral', icon, className, style }) {
  const tones = {
    neutral: 'bg-[#f6f3f4] text-ink-soft',
    rose: 'bg-blush text-[#b2415f]',
    mint: 'bg-[#E4F3EF] text-[#2F7D6B]',
    amber: 'bg-[#FDF0E0] text-[#A8702A]',
    lilac: 'bg-[#EEEBFA] text-[#5F51A8]',
    sky: 'bg-[#E2EEF9] text-[#2E6FA3]',
  }
  return (
    <span
      style={style}
      className={cx(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold leading-none',
        tones[tone],
        className,
      )}
    >
      {icon && <Icon name={icon} size={12} />}
      {children}
    </span>
  )
}

export function ProgressBar({ value, tint = '#D95D78', className, height = 8 }) {
  return (
    <div
      className={cx('w-full overflow-hidden rounded-full bg-[#f2e6ea]', className)}
      style={{ height }}
      role="progressbar"
      aria-valuenow={Math.round(value * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div
        className="h-full rounded-full transition-[width] duration-700 ease-out"
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, backgroundColor: tint }}
      />
    </div>
  )
}

export function EmptyState({ icon = 'Heart', title, message, action, className }) {
  return (
    <div className={cx('card flex flex-col items-center px-6 py-10 text-center', className)}>
      <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-blush text-ruby animate-float">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="font-display text-[17px] text-ink">{title}</h3>
      {message && <p className="mt-1.5 max-w-xs text-[13px] leading-relaxed text-ink-soft">{message}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

/* ---------------- Capa ilustrativa ---------------- */

/** Ilustração gerada a partir das cores da atividade/lugar — funciona offline. */
export function CoverArt({ art = ['#F8DDE5', '#E88CA8'], icon = 'Heart', className, size = 'md', photo }) {
  const heights = { sm: 'h-24', md: 'h-32', lg: 'h-44' }
  if (photo) {
    return (
      <div className={cx('relative overflow-hidden', heights[size], className)}>
        <img src={photo} alt="" className="h-full w-full object-cover" />
      </div>
    )
  }
  return (
    <div
      className={cx('relative overflow-hidden', heights[size], className)}
      style={{ background: `linear-gradient(135deg, ${art[0]} 0%, ${art[1]} 100%)` }}
      aria-hidden="true"
    >
      <div
        className="absolute -right-6 -top-8 h-28 w-28 rounded-full opacity-25"
        style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }}
      />
      <div
        className="absolute -bottom-10 -left-8 h-32 w-32 rounded-full opacity-20"
        style={{ background: 'radial-gradient(circle, #fff 0%, transparent 70%)' }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <Icon name={icon} size={size === 'lg' ? 46 : 34} className="text-white/85" strokeWidth={1.4} />
      </div>
    </div>
  )
}

/* ---------------- Campos de formulário ---------------- */

export function Field({ label, hint, children, className, required }) {
  return (
    <label className={cx('block', className)}>
      {label && (
        <span className="mb-1.5 flex items-center gap-1 text-[12.5px] font-semibold text-ink-soft">
          {label}
          {required && <span className="text-ruby">*</span>}
        </span>
      )}
      {children}
      {hint && <span className="mt-1 block text-[11.5px] text-ink-soft/80">{hint}</span>}
    </label>
  )
}

const inputBase =
  'w-full rounded-2xl border border-line bg-white px-3.5 py-3 text-[15px] text-ink outline-none transition placeholder:text-ink-soft/50 focus:border-rose focus:ring-4 focus:ring-blush/60'

export function Input({ className, ...rest }) {
  return <input className={cx(inputBase, className)} {...rest} />
}

export function Textarea({ className, rows = 4, ...rest }) {
  return <textarea rows={rows} className={cx(inputBase, 'resize-none leading-relaxed', className)} {...rest} />
}

export function Select({ className, children, ...rest }) {
  return (
    <div className="relative">
      <select className={cx(inputBase, 'appearance-none pr-10', className)} {...rest}>
        {children}
      </select>
      <Icon
        name="ChevronDown"
        size={16}
        className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-ink-soft"
      />
    </div>
  )
}

export function Toggle({ checked, onChange, label, description }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="press flex w-full items-center justify-between gap-3 text-left"
    >
      <span className="min-w-0">
        <span className="block text-[14px] font-semibold text-ink">{label}</span>
        {description && <span className="block text-[12px] text-ink-soft">{description}</span>}
      </span>
      <span
        className={cx(
          'relative h-7 w-12 shrink-0 rounded-full transition-colors',
          checked ? 'bg-ruby' : 'bg-[#e6dde0]',
        )}
      >
        <span
          className={cx(
            'absolute top-1 h-5 w-5 rounded-full bg-white shadow transition-all',
            checked ? 'left-6' : 'left-1',
          )}
        />
      </span>
    </button>
  )
}

export function SegmentedControl({ options, value, onChange, className }) {
  return (
    <div className={cx('flex rounded-2xl bg-[#f6eef1] p-1', className)}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          onClick={() => onChange(option.value)}
          className={cx(
            'press flex-1 rounded-xl px-3 py-2 text-[13px] font-semibold transition',
            value === option.value ? 'bg-white text-ruby shadow-sm' : 'text-ink-soft',
          )}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
}

/* ---------------- Sheet / Modal ---------------- */

export function Sheet({ open, onClose, title, subtitle, children, footer, size = 'md' }) {
  const ref = useRef(null)

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = previous
    }
  }, [open, onClose])

  if (!open) return null

  const maxHeights = { sm: 'max-h-[60vh]', md: 'max-h-[88vh]', lg: 'max-h-[94vh]' }

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center">
      <button
        aria-label="Fechar"
        onClick={onClose}
        className="absolute inset-0 bg-ink/35 backdrop-blur-[2px] animate-[fade-up_0.2s_ease]"
      />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        className={cx(
          'relative w-full sm:max-w-lg bg-cream rounded-t-[28px] sm:rounded-[28px] shadow-[0_-10px_40px_-12px_rgba(52,48,57,0.3)] overflow-hidden flex flex-col',
          maxHeights[size],
        )}
        style={{ animation: 'sheet-up 0.32s cubic-bezier(0.22, 1, 0.36, 1)' }}
      >
        <div className="shrink-0 px-5 pt-3 pb-3 bg-cream/95 backdrop-blur border-b border-line/70">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#e8d9de] sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-display text-[19px] leading-tight text-ink">{title}</h2>
              {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-soft">{subtitle}</p>}
            </div>
            <IconButton icon="X" label="Fechar" onClick={onClose} size={34} />
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && (
          <div className="shrink-0 border-t border-line/70 bg-white/80 px-5 py-3 safe-bottom backdrop-blur">
            {footer}
          </div>
        )}
      </div>
    </div>,
    document.body,
  )
}

/* ---------------- Toasts ---------------- */

export function ToastStack({ toasts, onDismiss }) {
  if (!toasts.length) return null
  return createPortal(
    <div className="pointer-events-none fixed inset-x-0 bottom-24 z-[60] flex flex-col items-center gap-2 px-4">
      {toasts.map((toast) => (
        <button
          key={toast.id}
          onClick={() => onDismiss(toast.id)}
          className={cx(
            'pointer-events-auto flex max-w-sm items-center gap-2.5 rounded-2xl px-4 py-3 text-[13.5px] font-semibold shadow-lift',
            toast.tone === 'error' ? 'bg-[#8d2f46] text-white' : 'bg-ink text-white',
          )}
          style={{ animation: 'rise 0.3s cubic-bezier(0.22,1,0.36,1)' }}
        >
          <Icon
            name={toast.icon || (toast.tone === 'error' ? 'AlertCircle' : 'Heart')}
            size={16}
            className={toast.tone === 'error' ? 'text-white' : 'text-rose'}
          />
          <span className="text-left leading-snug">{toast.message}</span>
        </button>
      ))}
    </div>,
    document.body,
  )
}

/* ---------------- Confirmação ---------------- */

export function ConfirmDialog({ data, onClose }) {
  useEffect(() => {
    if (!data) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') onClose(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [data, onClose])

  if (!data) return null

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-5">
      <button
        aria-label="Cancelar"
        className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]"
        onClick={() => onClose(false)}
      />
      <div
        role="alertdialog"
        aria-modal="true"
        className="relative w-full max-w-sm rounded-[26px] bg-white p-6 text-center shadow-lift animate-pop"
      >
        <div
          className={cx(
            'mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full',
            data.tone === 'danger' ? 'bg-[#fde8ec] text-[#c0394f]' : 'bg-blush text-ruby',
          )}
        >
          <Icon name={data.icon || (data.tone === 'danger' ? 'Trash2' : 'HelpCircle')} size={22} />
        </div>
        <h2 className="font-display text-[18px] text-ink">{data.title}</h2>
        {data.message && (
          <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{data.message}</p>
        )}
        <div className="mt-5 flex gap-2.5">
          <Button variant="outline" full onClick={() => onClose(false)}>
            {data.cancelLabel}
          </Button>
          <Button
            full
            className={data.tone === 'danger' ? 'bg-[#c0394f] hover:bg-[#a92f44]' : undefined}
            onClick={() => onClose(true)}
          >
            {data.confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  )
}

/* ---------------- Mensagem romântica ---------------- */

export function LoveNote({ children, className, icon = 'Heart' }) {
  return (
    <p
      className={cx(
        'flex items-center justify-center gap-2 text-center text-[12.5px] italic text-ink-soft/90',
        className,
      )}
    >
      <Icon name={icon} size={13} className="shrink-0 text-rose" />
      {children}
    </p>
  )
}
