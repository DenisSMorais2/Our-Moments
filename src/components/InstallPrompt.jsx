/** Convite discreto para instalar a app no telemóvel. */

import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, Icon } from './ui.jsx'

const DISMISS_KEY = 'our-moments:install-dismissed'

export default function InstallPrompt() {
  const [deferred, setDeferred] = useState(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault()
      if (localStorage.getItem(DISMISS_KEY)) return
      setDeferred(event)
      setVisible(true)
    }
    window.addEventListener('beforeinstallprompt', onPrompt)
    return () => window.removeEventListener('beforeinstallprompt', onPrompt)
  }, [])

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, '1')
    } catch {
      /* ignorado */
    }
    setVisible(false)
  }

  if (!visible || !deferred) return null

  return createPortal(
    <div className="fixed inset-x-0 bottom-20 z-50 px-4">
      <div className="mx-auto flex max-w-lg items-center gap-3 rounded-3xl border border-line bg-white p-3.5 shadow-lift">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-blush text-ruby">
          <Icon name="Download" size={20} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[13.5px] font-semibold text-ink">Instalar no telemóvel</p>
          <p className="text-[12px] leading-snug text-ink-soft">Fica no ecrã inicial e funciona offline.</p>
        </div>
        <Button
          size="sm"
          onClick={async () => {
            deferred.prompt()
            await deferred.userChoice
            setVisible(false)
          }}
        >
          Instalar
        </Button>
        <button
          type="button"
          aria-label="Agora não"
          onClick={dismiss}
          className="press text-ink-soft/60"
        >
          <Icon name="X" size={16} />
        </button>
      </div>
    </div>,
    document.body,
  )
}
