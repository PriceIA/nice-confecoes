// "Resumo da semana" — a folha de papel do Pedro, digital.
//
// A REGRA inteira mora aqui, sem React e sem Supabase: a tela
// (src/app/dashboard/ResumoSemana.tsx) só desenha o que estas funções devolvem.
//
//  - Cada coluna é um SETOR da folha (Conferir, Arte, Corte...).
//  - Cada cartão é um pedido, e ele fica no setor da PRIMEIRA etapa do pedido
//    (na ordem de `etapasDoPedido`) que não está `concluido` nem `nao_se_aplica`.
//  - Terminou a etapa, o cartão anda sozinho para o próximo setor; terminou
//    tudo, ele some.
//  - Vermelho = atraso da Nice (`atrasoDaNice`, regra 13 do CLAUDE.md).
//    Amarelo = prioridade (vem das notas, passo 2).
//  - Ordem dentro da coluna: atrasado (o mais atrasado em cima) → prioridade →
//    prazo mais perto.

import { endOfWeek, format, startOfWeek } from 'date-fns'
import type { EtapaProducao, Pedido } from '@/types'
import { etapasDoPedido, rotuloEtapa } from '@/lib/etapas'
import { prazoTexto } from '@/lib/helpers'
import { atrasoDaNice } from '@/lib/aguardandoCliente'

// ---------------------------------------------------------------------------
// Etapa do sistema → setor da folha
//
// ⚠️ PROVISÓRIO — falta o Pedro/Felipe confirmar. É o ÚNICO lugar para mudar.
// Etapa que não está aqui (as `extra_*` criadas pelo Pedro) vira um setor com
// o próprio nome, depois dos da folha.
// ---------------------------------------------------------------------------

/** Os setores da folha, na ordem em que aparecem na tela. */
export const SETORES_FOLHA = ['Conferir', 'Arte', 'Corte', 'Estampar', 'Costura', 'Prensa', 'Embalagem'] as const

export const SETOR_DA_ETAPA: Record<string, string> = {
  atendimento: 'Conferir',
  compra: 'Conferir',
  corte: 'Corte',
  costura: 'Costura',
  estamparia_silk: 'Estampar',
  prensa_dtf: 'Prensa',
  prensa_sublimacao: 'Prensa',
  acabamento: 'Embalagem',
  // 'Arte' ainda não tem etapa correspondente no sistema.
}

/** Status de pedido que entram no resumo. Orçamento ainda não é trabalho de fábrica. */
const STATUS_NO_RESUMO: Pedido['status'][] = ['aprovado', 'aguardando_pagamento', 'em_producao']

// ---------------------------------------------------------------------------
// Tipos
// ---------------------------------------------------------------------------

export type CartaoResumo = {
  pedidoId: string
  numero: string
  cliente: string
  /** Chave da etapa onde o pedido está parado — onde a nota do passo 2 vai morar. */
  etapa: string
  nota: string
  prazo: string
  atrasado: boolean
  prioridade: boolean
  /** Dias até a entrega (negativo = atrasado); `null` sem data. Só para ordenar. */
  dias: number | null
}

export type SetorResumo = {
  nome: string
  cartoes: CartaoResumo[]
}

/** Nota e prioridade por etapa (coluna `pedidos.notas_resumo`, passo 2). */
export type NotasResumo = Record<string, { nota?: string; prioridade?: boolean }>

// ---------------------------------------------------------------------------
// Regra
// ---------------------------------------------------------------------------

/** A etapa em que o pedido está agora, ou `null` se já passou por todas. */
export function etapaAtual(p: Pick<Pedido, 'progresso'>, etapas: EtapaProducao[]): string | null {
  const atual = etapasDoPedido(p.progresso, etapas).find(
    e => e.entrada?.status !== 'concluido' && e.entrada?.status !== 'nao_se_aplica',
  )
  return atual?.chave ?? null
}

export function setorDaEtapa(chave: string, etapas: EtapaProducao[]): string {
  return SETOR_DA_ETAPA[chave] ?? rotuloEtapa(chave, etapas)
}

function textoPrazo(dataEntrega: string): string {
  const { texto, dias } = prazoTexto(dataEntrega)
  if (dias === 0) return 'Hoje'
  return texto.charAt(0).toUpperCase() + texto.slice(1)
}

/** Atrasado (mais atrasado em cima) → prioridade → prazo mais perto → sem data no fim. */
export function compararCartoes(a: CartaoResumo, b: CartaoResumo): number {
  if (a.atrasado !== b.atrasado) return a.atrasado ? -1 : 1
  if (a.prioridade !== b.prioridade) return a.prioridade ? -1 : 1
  const da = a.dias ?? Number.MAX_SAFE_INTEGER
  const db = b.dias ?? Number.MAX_SAFE_INTEGER
  if (da !== db) return da - db
  return a.cliente.localeCompare(b.cliente, 'pt-BR')
}

/**
 * Monta as colunas. Os 7 setores da folha aparecem sempre (vazio = "Nada
 * aqui"); setor extra só aparece se tiver pedido.
 */
export function montarResumo(
  pedidos: (Pedido & { notasResumo?: NotasResumo | null })[],
  etapas: EtapaProducao[],
): SetorResumo[] {
  const porSetor = new Map<string, CartaoResumo[]>()
  for (const nome of SETORES_FOLHA) porSetor.set(nome, [])

  for (const p of pedidos) {
    if (!STATUS_NO_RESUMO.includes(p.status)) continue
    const etapa = etapaAtual(p, etapas)
    if (!etapa) continue

    const setor = setorDaEtapa(etapa, etapas)
    const notas = p.notasResumo?.[etapa]
    const cartao: CartaoResumo = {
      pedidoId: p.id,
      numero: p.numero,
      cliente: p.cliente?.nome || p.cliente?.empresa || `Pedido ${p.numero}`,
      etapa,
      nota: notas?.nota?.trim() ?? '',
      prazo: textoPrazo(p.dataEntrega),
      atrasado: atrasoDaNice(p),
      prioridade: notas?.prioridade === true,
      dias: prazoTexto(p.dataEntrega).dias,
    }
    if (!porSetor.has(setor)) porSetor.set(setor, [])
    porSetor.get(setor)!.push(cartao)
  }

  return Array.from(porSetor.entries()).map(([nome, cartoes]) => ({
    nome,
    cartoes: cartoes.sort(compararCartoes),
  }))
}

/** "Semana de 07 a 13/12" (segunda a domingo). Mês diferente: "Semana de 28/12 a 03/01". */
export function rotuloSemana(hoje = new Date()): string {
  const ini = startOfWeek(hoje, { weekStartsOn: 1 })
  const fim = endOfWeek(hoje, { weekStartsOn: 1 })
  const mesmoMes = ini.getMonth() === fim.getMonth()
  return `Semana de ${format(ini, mesmoMes ? 'dd' : 'dd/MM')} a ${format(fim, 'dd/MM')}`
}
