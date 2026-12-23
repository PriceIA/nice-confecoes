import type { Viewport } from 'next'
import { Rubik } from 'next/font/google'
import './uniformes.css'

// Fonte própria do site de uniformes (só 3 pesos, para carregar rápido no 3G).
const rubik = Rubik({ subsets: ['latin'], weight: ['400', '700', '800'], display: 'swap', variable: '--fonte-uni' })

// Barra do navegador verde Nice, emendando com o topo. Zoom continua liberado (sem maximumScale).
export const viewport: Viewport = { width: 'device-width', initialScale: 1, viewportFit: 'cover', themeColor: '#3a8c2f' }

export default function LayoutUniformes({ children }: { children: React.ReactNode }) {
  return <div className={rubik.variable}>{children}</div>
}
