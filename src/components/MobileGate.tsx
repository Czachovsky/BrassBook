import { useEffect, useState, type ReactNode } from 'react'
import QRCode from 'qrcode'
import { Credit } from './Credit'

/**
 * Telefon/tablet: dotyk (pointer: coarse) albo wąski ekran.
 * Desktop dostaje ekran blokady z kodem QR do otwarcia apki na telefonie.
 */
const MOBILE_QUERY = '(pointer: coarse), (max-width: 820px)'

export default function MobileGate({ children }: { children: ReactNode }) {
  const [isMobile, setIsMobile] = useState(() => window.matchMedia(MOBILE_QUERY).matches)
  const [qr, setQr] = useState<string | null>(null)

  useEffect(() => {
    const mq = window.matchMedia(MOBILE_QUERY)
    const onChange = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])

  useEffect(() => {
    if (isMobile) return
    QRCode.toDataURL(window.location.origin, {
      width: 220,
      margin: 1,
      color: { dark: '#e9e6dd', light: '#16181d' },
    }).then(setQr)
  }, [isMobile])

  if (isMobile) return children

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 px-6 text-center">
      <img src="/icon.svg" alt="" className="h-16 w-16 rounded-xl" />
      <div>
        <h1 className="display text-3xl font-bold">
          Brass<span className="text-brass">Book</span>
        </h1>
        <p className="mt-2 max-w-xs text-sm text-ink-muted">
          To aplikacja mobilna — otwórz ją na telefonie i dodaj do ekranu głównego.
        </p>
      </div>
      {qr && (
        <img
          src={qr}
          alt={`Kod QR z adresem ${window.location.origin}`}
          className="rounded-lg border border-steel-800"
        />
      )}
      <p className="font-mono text-xs text-ink-faint">{window.location.origin}</p>
      <Credit />
    </div>
  )
}
