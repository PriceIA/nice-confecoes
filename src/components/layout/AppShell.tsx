'use client'
import { useEffect, useState } from 'react'
import { useAuth } from '@/components/AuthProvider'
import RecadosProvider from '@/components/recados/RecadosProvider'
import Sidebar, { NIVEIS_ZOOM } from './Sidebar'
import clsx from 'clsx'

// Sem membro só acontece em rota pública (/login), onde a navegação do app não
// deve aparecer.
const CHAVE_MENU = 'nice-menu-recolhido'
const CHAVE_ZOOM = 'nice-zoom-conteudo'

export default function AppShell({ children }: { children: React.ReactNode }) {
  const { membro } = useAuth()
  // Menu lateral escondido no desktop (pedido do Felipe, 11/12/2026). Guardado
  // por aparelho; lido no efeito para o 1º render bater com o do servidor.
  const [recolhido, setRecolhido] = useState(false)
  useEffect(() => {
    try { setRecolhido(localStorage.getItem(CHAVE_MENU) === '1') } catch { /* sem storage */ }
  }, [])
  function alternarMenu() {
    setRecolhido(v => {
      try { localStorage.setItem(CHAVE_MENU, v ? '0' : '1') } catch { /* sem storage */ }
      return !v
    })
  }

  // Tamanho do texto do conteúdo (pedido do Felipe, 11/12/2026). Usa `zoom`
  // CSS só no contêiner do conteúdo: escala rem E px juntos, como o zoom do
  // navegador, sem mexer no menu lateral. Guardado por aparelho.
  const [zoom, setZoom] = useState(1)
  useEffect(() => {
    try {
      const v = Number(localStorage.getItem(CHAVE_ZOOM))
      if (NIVEIS_ZOOM.includes(v)) setZoom(v)
    } catch { /* sem storage */ }
  }, [])
  function mudarZoom(passo: -1 | 0 | 1) {
    setZoom(atual => {
      const i = NIVEIS_ZOOM.indexOf(atual)
      const novo = passo === 0 ? 1 : NIVEIS_ZOOM[Math.min(NIVEIS_ZOOM.length - 1, Math.max(0, i + passo))]
      try { localStorage.setItem(CHAVE_ZOOM, String(novo)) } catch { /* sem storage */ }
      return novo
    })
  }

  if (!membro) return <>{children}</>

  return (
    <RecadosProvider>
      <div className="flex min-h-screen">
        <Sidebar recolhido={recolhido} alternar={alternarMenu} zoom={zoom} mudarZoom={mudarZoom} />
        <main className={clsx('flex-1 min-h-screen print:ml-0 transition-[margin] duration-200', recolhido ? 'md:pt-14 print:pt-0' : 'md:ml-60')}>
          {/* `print:[zoom:1]`: a impressão sai sempre no tamanho normal. */}
          <div className="p-8 pt-20 md:pt-8 print:p-0 print:[zoom:1]" style={{ zoom }}>{children}</div>
        </main>
      </div>
    </RecadosProvider>
  )
}
