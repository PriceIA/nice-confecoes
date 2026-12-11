'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import {
  LayoutDashboard, ClipboardList, PlusCircle,
  Factory, Users, Users2, BarChart3, Menu, MessageCircle, X, Table2, Settings, LogOut,
  KanbanSquare, PackageCheck, Warehouse, PanelLeftClose, PanelLeftOpen, AArrowDown, AArrowUp
} from 'lucide-react'
import clsx from 'clsx'
import { LogoNiceN } from '@/components/LogoNiceN'
import { useMembro } from '@/components/AuthProvider'
import { useRecados } from '@/components/recados/RecadosProvider'
import BotaoTema from '@/components/BotaoTema'
import { PERFIL_LABEL, podeAcessarRota } from '@/lib/permissoes'

/** Tamanhos do texto da área de conteúdo (o menu lateral não muda). 1 = 100%. */
export const NIVEIS_ZOOM = [0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1, 1.1, 1.25, 1.5]

type ZoomProps = { zoom: number; mudarZoom: (passo: -1 | 0 | 1) => void }

/**
 * A− 100% A+ : tamanho do texto da área de conteúdo. O menu lateral não muda.
 * Clicar no percentual volta para 100%.
 */
function ControleTexto({ zoom, mudarZoom, className }: ZoomProps & { className?: string }) {
  const pct = Math.round(zoom * 100)
  const botao = 'h-11 w-11 shrink-0 rounded-lg flex items-center justify-center text-nice-200 hover:bg-nice-700 hover:text-white disabled:opacity-40 disabled:hover:bg-transparent transition-colors'
  return (
    <div role="group" aria-label="Tamanho do texto" className={clsx('flex items-center', className)}>
      <button type="button" onClick={() => mudarZoom(-1)} disabled={zoom <= NIVEIS_ZOOM[0]}
        aria-label="Diminuir o texto" title="Diminuir o texto" className={botao}>
        <AArrowDown className="w-5 h-5" />
      </button>
      <button type="button" onClick={() => mudarZoom(0)}
        aria-label={`Texto em ${pct}%. Voltar para 100%`} title="Voltar para 100%"
        className="num h-11 min-w-12 rounded-lg px-1 text-sm font-semibold text-white hover:bg-nice-700 transition-colors">
        {pct}%
      </button>
      <button type="button" onClick={() => mudarZoom(1)} disabled={zoom >= NIVEIS_ZOOM[NIVEIS_ZOOM.length - 1]}
        aria-label="Aumentar o texto" title="Aumentar o texto" className={botao}>
        <AArrowUp className="w-5 h-5" />
      </button>
    </div>
  )
}

const NAV = [
  { href: '/dashboard',      label: 'Dashboard',        icon: LayoutDashboard },
  { href: '/pedidos',        label: 'Pedidos',          icon: ClipboardList },
  { href: '/clientes',       label: 'Clientes',         icon: Users2 },
  { href: '/tabela-precos',  label: 'Tabela de Preços', icon: Table2 },
  { href: '/novo-pedido',    label: 'Novo Pedido',      icon: PlusCircle },
  { href: '/producao',       label: 'Produção',         icon: Factory },
  // Fila de pedidos com os 8 setores concluídos, prontos pra sair. Só
  // gestor/recepcionista — mesma regra de quem pode mudar status de pedido
  // (src/lib/permissoes.ts). Não está em LEITURA_PRODUCAO.rotas de propósito.
  { href: '/entregas',       label: 'Entregas',         icon: PackageCheck },
  // Estoque de malha e tecido (Fase K). Gestão e corte — o corte está em
  // CORTE.rotas (permissoes.ts), o resto da produção não vê.
  { href: '/almoxarifado',   label: 'Almoxarifado',     icon: Warehouse },
  // Módulo separado da Produção: aqui são tarefas livres, lá é o progresso real
  // dos pedidos pelos 8 setores.
  { href: '/quadros',        label: 'Quadros',          icon: KanbanSquare },
  { href: '/terceirizadas',  label: 'Terceirizadas',    icon: Users },
  { href: '/relatorios',     label: 'Relatórios',       icon: BarChart3 },
  { href: '/configuracoes',  label: 'Configurações',    icon: Settings },
]

function SidebarContent({ pathname, onNavigate, onRecolher, zoom, mudarZoom }: Partial<ZoomProps> & {
  pathname: string
  onNavigate?: () => void
  /** Só no desktop: esconde o menu. */
  onRecolher?: () => void
}) {
  const { membro, permissoes, sair } = useMembro()
  const { naoLidas, aberto, abrir } = useRecados()

  // O menu esconde o que o perfil não pode abrir. Quem decide é a mesma função
  // que o middleware usa, então menu e bloqueio nunca divergem.
  const itens = membro
    ? NAV.filter(item => podeAcessarRota(membro.perfil, item.href))
    : []

  return (
    <>
      {/* Logo */}
      <div className="px-5 py-6 border-b border-nice-700">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-nice-400 flex items-center justify-center shadow-md">
            <LogoNiceN className="w-8 h-7 text-white" />
          </div>
          <div className="flex-1">
            <div className="text-white font-bold text-base leading-tight">Nice</div>
            <div className="text-nice-300 text-xs font-medium">Confecções</div>
          </div>
          {onRecolher && (
            <button
              type="button"
              onClick={onRecolher}
              aria-label="Esconder menu" aria-expanded={true}
              title="Esconder menu"
              className="btn-icone h-11 w-11 shrink-0 text-nice-200 hover:bg-nice-700 hover:text-white"
            >
              <PanelLeftClose className="w-5 h-5" />
            </button>
          )}
        </div>
        {zoom !== undefined && mudarZoom && (
          <div className="mt-3 flex items-center justify-between">
            <span className="text-nice-300 text-xs font-medium">Texto</span>
            <ControleTexto zoom={zoom} mudarZoom={mudarZoom} />
          </div>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {permissoes.usarRecados && (
          <button
            onClick={() => { abrir(); onNavigate?.() }}
            className={clsx(
              'sidebar-link w-full',
              aberto ? 'bg-nice-500 text-white shadow-sm' : 'text-nice-200 hover:bg-nice-700 hover:text-white'
            )}
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="flex-1 text-left">Recados</span>
            {naoLidas > 0 && (
              // Tons FIXOS da escala nice-*, não variável de superfície: a sidebar é
              // verde nos dois temas, e --superficie escurece no escuro — bolinha e
              // número ficariam ambos escuros, quase invisíveis.
              <span className="bg-nice-50 text-nice-800 text-[11px] font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center shrink-0">
                {naoLidas}
              </span>
            )}
          </button>
        )}
        {itens.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href))
          return (
            <Link key={href} href={href} onClick={onNavigate} className={clsx(
              'sidebar-link',
              active
                ? 'bg-nice-500 text-white shadow-sm'
                : 'text-nice-200 hover:bg-nice-700 hover:text-white'
            )}>
              <Icon className="w-4 h-4 shrink-0" />
              {label}
            </Link>
          )
        })}
      </nav>

      {/* Usuário logado */}
      <div className="px-4 py-4 border-t border-nice-700 space-y-2">
        <Link
          href="/perfil"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-1 py-1 hover:bg-nice-700 transition-colors"
        >
          <div className="w-8 h-8 rounded-full bg-nice-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            {membro?.nome?.charAt(0).toUpperCase() ?? '?'}
          </div>
          <div className="min-w-0">
            <div className="text-white text-sm font-medium truncate">{membro?.nome ?? '—'}</div>
            <div className="text-nice-300 text-xs">
              {membro ? PERFIL_LABEL[membro.perfil] : '—'}
            </div>
          </div>
        </Link>
        <BotaoTema />
        <button
          onClick={sair}
          className="flex items-center gap-3 w-full px-3 py-2 rounded-xl text-sm font-medium text-nice-200 hover:bg-nice-700 hover:text-white transition-colors"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          Sair
        </button>
      </div>
    </>
  )
}

export default function Sidebar({ recolhido, alternar, zoom, mudarZoom }: ZoomProps & { recolhido: boolean; alternar: () => void }) {
  const pathname = usePathname()
  const [open, setOpen] = useState(false)
  const { permissoes } = useMembro()
  const { naoLidas, abrir } = useRecados()

  return (
    <>
      {/* Topbar mobile */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-nice-800 flex items-center justify-between px-4 z-40 shadow-xl print:hidden">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-nice-400 flex items-center justify-center shadow-md">
            <LogoNiceN className="w-7 h-6 text-white" />
          </div>
          <div className="text-white font-bold text-sm">Nice Confecções</div>
        </div>
        <div className="flex items-center gap-1 -mr-2">
          {permissoes.usarRecados && (
            <button
              onClick={abrir}
              aria-label={naoLidas > 0 ? `Recados, ${naoLidas} não lidos` : 'Recados'}
              className="relative text-white p-2"
            >
              <MessageCircle className="w-5 h-5" />
              {naoLidas > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-nice-50 text-nice-800 text-[10px] font-bold rounded-full min-w-4 h-4 px-1 flex items-center justify-center">
                  {naoLidas}
                </span>
              )}
            </button>
          )}
          <BotaoTema variante="icone" />
          <button onClick={() => setOpen(true)} aria-label="Abrir menu" className="text-white p-2">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </header>

      {/* Sidebar fixa no desktop — pode ser escondida (AppShell guarda a escolha) */}
      {recolhido ? (
        <div className="hidden md:flex fixed left-3 top-3 z-40 items-center gap-1 rounded-xl bg-nice-800 p-0.5 shadow-xl print:hidden">
          <button
            type="button"
            onClick={alternar}
            aria-label="Mostrar menu" aria-expanded={false}
            title="Mostrar menu"
            className="h-11 w-11 flex items-center justify-center rounded-lg text-white hover:bg-nice-700"
          >
            <PanelLeftOpen className="w-5 h-5" />
          </button>
          <ControleTexto zoom={zoom} mudarZoom={mudarZoom} className="border-l border-nice-700 pl-1" />
        </div>
      ) : (
        <aside className="hidden md:flex fixed left-0 top-0 h-screen w-60 bg-nice-800 flex-col z-40 shadow-xl print:hidden">
          <SidebarContent pathname={pathname} onRecolher={alternar} zoom={zoom} mudarZoom={mudarZoom} />
        </aside>
      )}

      {/* Drawer mobile */}
      {open && (
        <div className="md:hidden fixed inset-0 z-50 flex print:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="relative h-screen w-60 bg-nice-800 flex flex-col shadow-xl">
            <button onClick={() => setOpen(false)} aria-label="Fechar menu" className="absolute top-5 right-4 text-white p-1">
              <X className="w-5 h-5" />
            </button>
            <SidebarContent pathname={pathname} onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}
    </>
  )
}
