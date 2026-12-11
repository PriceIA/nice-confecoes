'use client'
import { useEffect, useMemo, useState } from 'react'
import Link from 'next/link'
import clsx from 'clsx'
import { RefreshCw } from 'lucide-react'
import { getPedidos } from '@/lib/store'
import { carregarEtapas, ETAPAS_PADRAO } from '@/lib/etapas'
import { montarResumo, rotuloSemana, type CartaoResumo } from '@/lib/resumoSemana'
import { classificarErro, sufixoCodigo } from '@/lib/erros'
import type { EtapaProducao, Pedido } from '@/types'

// ===========================================================================
// Aba "Resumo da semana" do /dashboard — a folha do Pedro, digital.
//
// Mockup aprovado: "D" (artifact "Mockup: Resumo da semana"). Uma coluna por
// setor, um cartão por cliente. A regra de quem fica onde mora toda em
// src/lib/resumoSemana.ts; aqui é só desenho.
// ===========================================================================

function descreverFalha(err: unknown): string {
  const f = classificarErro(err)
  if (f.tipo === 'offline') return 'Sem internet. Confira a conexão e tente de novo.'
  if (f.tipo === 'rede') return 'Servidor inacessível. Tente de novo em instantes.'
  if (f.tipo === 'permissao') return 'Seu perfil não tem permissão para ver os pedidos.'
  return `Não foi possível carregar o resumo (falha${sufixoCodigo(f)}: ${f.message || 'erro desconhecido'}).`
}

function Cartao({ c }: { c: CartaoResumo }) {
  return (
    <Link
      href={`/pedidos/${c.pedidoId}`}
      className={clsx(
        'flex flex-col gap-1 rounded-xl border-2 p-3.5 transition-shadow hover:shadow-md',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-marca',
        c.atrasado
          ? 'border-red-400 bg-red-100 text-red-800'
          : c.prioridade
            ? 'border-yellow-400 bg-yellow-100 text-yellow-900'
            : 'border-borda bg-superficie text-conteudo',
      )}
    >
      <span className="text-xl font-extrabold leading-tight">{c.cliente}</span>
      {c.nota && <span className="text-base leading-snug">{c.nota}</span>}
      <span className={clsx('text-base font-bold', !c.atrasado && !c.prioridade && 'text-suave')}>
        {c.atrasado && '⚠ '}{c.prazo}
      </span>
    </Link>
  )
}

export default function ResumoSemana() {
  const [pedidos, setPedidos] = useState<Pedido[]>([])
  const [etapas, setEtapas] = useState<EtapaProducao[]>(ETAPAS_PADRAO)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState<string | null>(null)

  async function carregar() {
    setErro(null)
    setCarregando(true)
    try {
      const [ps, cat] = await Promise.all([
        getPedidos(),
        // Catálogo é só para nome de etapa extra; se falhar, os nomes padrão bastam.
        carregarEtapas().catch(() => ({ etapas: ETAPAS_PADRAO, semente: true })),
      ])
      setPedidos(ps)
      setEtapas(cat.etapas)
    } catch (err) {
      setErro(descreverFalha(err))
    } finally {
      setCarregando(false)
    }
  }

  useEffect(() => { carregar() }, [])

  const setores = useMemo(() => montarResumo(pedidos, etapas), [pedidos, etapas])
  const total = setores.reduce((a, s) => a + s.cartoes.length, 0)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-titulo">Resumo da semana</h1>
          <p className="mt-0.5 text-lg text-suave">
            {rotuloSemana()} · o mais atrasado fica em cima
          </p>
        </div>
        <button type="button" onClick={carregar} className="btn-secondary" disabled={carregando}>
          <RefreshCw size={18} className={clsx(carregando && 'animate-spin')} />
          Atualizar
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-5 text-lg text-conteudo">
        <span className="inline-flex items-center gap-2">
          <span className="h-6 w-6 rounded-md border-2 border-yellow-400 bg-yellow-100" aria-hidden />
          Amarelo = prioridade
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-6 w-6 rounded-md border-2 border-red-400 bg-red-100" aria-hidden />
          Vermelho = atrasado
        </span>
        {!carregando && !erro && (
          <span className="text-suave">{total} {total === 1 ? 'pedido' : 'pedidos'} na fábrica</span>
        )}
      </div>

      {erro && (
        <div className="rounded-xl border border-red-300 bg-red-100 p-4 text-red-800" role="alert">
          {erro}{' '}
          <button type="button" className="font-bold underline" onClick={carregar}>Tentar de novo</button>
        </div>
      )}

      <div className="flex items-start gap-3.5 overflow-x-auto pb-3">
        {setores.map(s => (
          <section
            key={s.nome}
            aria-label={`${s.nome}: ${s.cartoes.length}`}
            className="flex w-[270px] shrink-0 flex-col gap-2.5 rounded-2xl border border-borda bg-superficie-2 p-3"
          >
            <header className="flex items-center justify-between border-b-2 border-marca px-1 pb-2 pt-1">
              <h2 className="text-2xl font-extrabold text-titulo">{s.nome}</h2>
              <span className="num rounded-full bg-marca px-3 py-0.5 text-lg font-extrabold text-white">
                {carregando ? '…' : s.cartoes.length}
              </span>
            </header>
            {carregando
              ? <div className="h-20 animate-pulse rounded-xl bg-superficie-3" />
              : s.cartoes.length === 0
                ? <p className="px-1 py-2 text-lg text-suave">Nada aqui</p>
                : s.cartoes.map(c => <Cartao key={c.pedidoId} c={c} />)}
          </section>
        ))}
      </div>

      <p className="text-base leading-relaxed text-suave">
        Cada coluna é um setor, cada cartão é um cliente. Terminou no setor, o cartão anda sozinho
        para o próximo. Toque no cartão para abrir o pedido.
      </p>
    </div>
  )
}
