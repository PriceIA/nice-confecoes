'use client'
import { useEffect, useMemo, useState } from 'react'
import Image from 'next/image'
import clsx from 'clsx'
import {
  ArrowLeft, CalendarClock, Check, Copy, CreditCard, MessageCircle, Minus, Plus, School, Send, ShieldCheck,
  ShoppingBag, Shirt, Trash2,
} from 'lucide-react'
import {
  CHAVE_PIX, ESCOLAS, FORMAS_SINAL, MAX_PARCELAS, amostra, coresDe, dataLimiteTexto, dentroDoPrazoDasAulas, diasAteLimite,
  linkWhatsApp, menorPreco, mensagemDoPedido, numeroDoPedido, precoDoTamanho, produtosVisiveis, sinalDe, tamanhosDe,
  textoPrazo, totalDe, valorNaForma, DIAS_UTEIS_DEPOIS,
  type DadosCliente, type Escola, type FormaSinal, type ItemCarrinho, type Produto,
} from '@/lib/uniformes/catalogo'
import { Desenho, DesenhoUniforme } from './Desenho'

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

type Etapa = 'escola' | 'pecas' | 'dados' | 'enviar'
const ETAPAS: { id: Etapa; rotulo: string }[] = [
  { id: 'escola', rotulo: 'Escola' },
  { id: 'pecas', rotulo: 'Peças' },
  { id: 'dados', rotulo: 'Seus dados' },
  { id: 'enviar', rotulo: 'Enviar' },
]

const CLIENTE_VAZIO: DadosCliente = { responsavel: '', telefone: '', aluno: '', turma: '', formaSinal: 'Pix', parcelas: 1, observacoes: '' }

/** "Agora" só depois de montar no navegador: o HTML do servidor não pode depender do relógio de quem abre. */
function useAgora(): Date | null {
  const [agora, setAgora] = useState<Date | null>(null)
  useEffect(() => { setAgora(new Date()) }, [])
  return agora
}

export default function PedidoUniformes() {
  const [etapa, setEtapa] = useState<Etapa>('escola')
  const [escola, setEscola] = useState<Escola | null>(null)
  const [itens, setItens] = useState<ItemCarrinho[]>([])
  const [cliente, setCliente] = useState<DadosCliente>(CLIENTE_VAZIO)
  const [pedido, setPedido] = useState<{ numero: string; texto: string } | null>(null)
  const [copiado, setCopiado] = useState(false)
  const agora = useAgora()

  const total = totalDe(itens)
  const pecas = itens.reduce((s, i) => s + i.quantidade, 0)

  function irPara(e: Etapa, alvo?: string) {
    setEtapa(e)
    requestAnimationFrame(() => {
      const el = alvo ? document.getElementById(alvo) : null
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      else window.scrollTo({ top: 0, behavior: 'smooth' })
    })
  }

  function escolher(e: Escola) {
    if (escola?.id !== e.id) setItens([])
    setEscola(e)
    irPara('pecas', 'conteudo')
  }

  function adicionar(item: ItemCarrinho) {
    setItens(atual => {
      const i = atual.findIndex(x => x.chave === item.chave && x.tamanho === item.tamanho && x.cor === item.cor)
      if (i < 0) return [...atual, item]
      return atual.map((x, j) => (j === i ? { ...x, quantidade: x.quantidade + item.quantidade } : x))
    })
  }

  function mudarQuantidade(i: number, delta: number) {
    setItens(atual => atual.flatMap((x, j) => {
      if (j !== i) return [x]
      const q = x.quantidade + delta
      return q <= 0 ? [] : [{ ...x, quantidade: q }]
    }))
  }

  function finalizar(e: React.FormEvent) {
    e.preventDefault()
    if (!escola || !itens.length) return
    const quando = new Date()
    const numero = numeroDoPedido(quando)
    setPedido({ numero, texto: mensagemDoPedido(numero, escola, itens, cliente, quando) })
    setCopiado(false)
    irPara('enviar', 'conteudo')
  }

  async function copiar() {
    if (!pedido) return
    try {
      await navigator.clipboard.writeText(pedido.texto)
      setCopiado(true)
    } catch { /* sem permissão de área de transferência: o botão do WhatsApp continua valendo */ }
  }

  function recomecar() {
    setEscola(null); setItens([]); setCliente(CLIENTE_VAZIO); setPedido(null)
    irPara('escola')
  }

  const indiceEtapa = ETAPAS.findIndex(x => x.id === etapa)

  return (
    <div className="min-h-screen bg-fundo pb-28 text-conteudo">
      {/* Topo: marca + promessa + a regra do prazo, que é o que o pai mais precisa saber. */}
      <header className="relative overflow-hidden bg-nice-800 text-white">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-nice-700" aria-hidden />
        <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rounded-full bg-nice-600 opacity-40" aria-hidden />
        <div className="relative mx-auto grid max-w-6xl gap-6 px-4 pb-8 pt-6 sm:pt-10 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-center">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full bg-nice-700 px-3 py-1 text-sm font-semibold text-nice-100">
              <Shirt className="h-4 w-4" aria-hidden /> Nice Confecções · Uniformes escolares
            </p>
            <h1 className="mt-4 text-[2rem] font-bold leading-[1.08] tracking-tight sm:text-5xl">
              O uniforme da escola, pedido pelo celular
            </h1>
            <p className="mt-3 max-w-lg text-base text-nice-100 sm:text-lg">
              Escolha a escola, veja as peças com o preço de cada tamanho e mande o pedido pronto pelo WhatsApp. Sem fila e sem esperar resposta.
            </p>
            {etapa === 'escola' && (
              <button type="button" onClick={() => irPara('escola', 'conteudo')}
                className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-xl bg-white px-6 text-base font-semibold text-nice-800 transition-colors hover:bg-nice-50">
                <School className="h-5 w-5" aria-hidden /> Escolher a escola
              </button>
            )}
          </div>
          <AvisoPrazo agora={agora} />
        </div>
        {etapa !== 'escola' && (
          <nav className="relative border-t border-nice-700 bg-nice-900/40" aria-label="Etapas do pedido">
            <ol className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-3 text-sm">
              {ETAPAS.map((x, i) => (
                <li key={x.id} aria-current={x.id === etapa ? 'step' : undefined}
                  className={clsx('flex shrink-0 items-center gap-2 rounded-full px-3 py-1.5 font-semibold',
                    x.id === etapa ? 'bg-white text-nice-800' : i < indiceEtapa ? 'text-white' : 'text-nice-200')}>
                  <span className={clsx('flex h-5 w-5 items-center justify-center rounded-full text-xs',
                    x.id === etapa ? 'bg-nice-800 text-white' : i < indiceEtapa ? 'bg-nice-500 text-white' : 'bg-nice-700 text-nice-100')}>
                    {i < indiceEtapa ? <Check className="h-3 w-3" aria-hidden /> : i + 1}
                  </span>
                  {x.rotulo}
                </li>
              ))}
            </ol>
          </nav>
        )}
      </header>

      <main id="conteudo" className="mx-auto max-w-6xl scroll-mt-4 px-4 py-8">
        {etapa === 'escola' && (
          <>
            <ComoFunciona />
            <EscolherEscola atual={escola} escolher={escolher} />
          </>
        )}

        {etapa === 'pecas' && escola && (
          <Catalogo escola={escola} adicionar={adicionar} trocarEscola={() => irPara('escola', 'conteudo')} />
        )}

        {etapa === 'dados' && escola && (
          <form onSubmit={finalizar} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="space-y-6">
              <section className="card">
                <h2 className="text-xl font-bold text-titulo">Para quem é o pedido?</h2>
                <p className="mt-1 text-sm text-suave">Usamos só para avisar quando o uniforme ficar pronto.</p>
                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <Campo id="responsavel" rotulo="Nome do responsável" valor={cliente.responsavel} autoComplete="name"
                    mudar={v => setCliente(c => ({ ...c, responsavel: v }))} obrigatorio />
                  <Campo id="telefone" rotulo="WhatsApp" valor={cliente.telefone} autoComplete="tel" tipo="tel" placeholder="(12) 99999-9999"
                    mudar={v => setCliente(c => ({ ...c, telefone: v }))} obrigatorio />
                  <Campo id="aluno" rotulo="Nome do aluno" valor={cliente.aluno}
                    mudar={v => setCliente(c => ({ ...c, aluno: v }))} obrigatorio />
                  <Campo id="turma" rotulo="Turma ou série" valor={cliente.turma} placeholder="Ex.: 3º ano B"
                    mudar={v => setCliente(c => ({ ...c, turma: v }))} />
                  <div className="sm:col-span-2">
                    <label htmlFor="observacoes" className="label">Observações (opcional)</label>
                    <textarea id="observacoes" rows={2} className="input text-base" placeholder="Ex.: separar em sacolas com o nome de cada filho"
                      value={cliente.observacoes} onChange={e => setCliente(c => ({ ...c, observacoes: e.target.value }))} />
                  </div>
                </div>
              </section>

              <section className="card">
                <h2 className="text-xl font-bold text-titulo">Sinal de 50% para confirmar</h2>
                <p className="mt-1 text-sm text-suave">
                  Você paga metade agora e o restante, <strong className="num text-conteudo">{moeda(total - sinalDe(total))}</strong>, na entrega.
                </p>
                <div className="mt-4 grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Como vai pagar o sinal">
                  {FORMAS_SINAL.map(f => {
                    const ativo = cliente.formaSinal === f
                    return (
                      <button key={f} type="button" role="radio" aria-checked={ativo}
                        onClick={() => setCliente(c => ({ ...c, formaSinal: f as FormaSinal, parcelas: 1 }))}
                        className={clsx('relative min-h-16 rounded-2xl border-2 px-4 py-3 text-left transition-colors',
                          ativo ? 'border-marca bg-marca-suave' : 'border-borda bg-superficie hover:border-borda-forte')}>
                        {ativo && <Check className="absolute right-3 top-3 h-4 w-4 text-marca-texto" aria-hidden />}
                        <span className="block text-sm font-semibold text-conteudo">{f}</span>
                        <span className="num block text-lg font-bold text-titulo">{moeda(valorNaForma(sinalDe(total), f as FormaSinal, 1))}</span>
                        {f === 'Pix' && <span className="block text-xs font-semibold text-marca-texto">Menor valor</span>}
                      </button>
                    )
                  })}
                </div>
                {cliente.formaSinal === 'Cartão de crédito' && (
                  <div className="mt-4">
                    <label htmlFor="parcelas" className="label">Parcelas</label>
                    <select id="parcelas" className="input min-h-12 text-base sm:w-80" value={cliente.parcelas}
                      onChange={e => setCliente(c => ({ ...c, parcelas: Number(e.target.value) }))}>
                      {Array.from({ length: MAX_PARCELAS }, (_, i) => i + 1).map(n => {
                        const v = valorNaForma(sinalDe(total), 'Cartão de crédito', n)
                        return <option key={n} value={n}>{n === 1 ? `À vista · ${moeda(v)}` : `${n}x de ${moeda(Math.ceil((v / n) * 100) / 100)} · total ${moeda(v)}`}</option>
                      })}
                    </select>
                  </div>
                )}
                <p className="mt-4 flex gap-2 rounded-xl bg-superficie-2 p-3 text-sm text-suave">
                  {cliente.formaSinal === 'Pix'
                    ? <><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-marca-texto" aria-hidden /><span>Chave Pix da Nice: <strong className="num text-conteudo">{CHAVE_PIX}</strong>. Depois de enviar o pedido, mande o comprovante na mesma conversa.</span></>
                    : <><CreditCard className="mt-0.5 h-4 w-4 shrink-0 text-marca-texto" aria-hidden /><span>A Nice responde no WhatsApp com o link seguro para pagar no cartão.</span></>}
                </p>
              </section>

              <div className="flex flex-wrap justify-between gap-3">
                <button type="button" className="btn-secondary min-h-12" onClick={() => irPara('pecas', 'conteudo')}>
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar às peças
                </button>
                <button type="submit" className="btn-primary min-h-12 px-6 text-base">Revisar e enviar</button>
              </div>
            </div>
            <Carrinho escola={escola} itens={itens} mudarQuantidade={mudarQuantidade} agora={agora} />
          </form>
        )}

        {etapa === 'enviar' && escola && pedido && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <section className="card">
              <div className="flex items-start gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-marca-suave text-marca-texto">
                  <MessageCircle className="h-6 w-6" aria-hidden />
                </span>
                <div>
                  <h2 className="text-xl font-bold text-titulo">Falta só um toque</h2>
                  <p className="mt-1 text-sm text-suave">
                    O pedido <span className="num font-semibold text-conteudo">{pedido.numero}</span> está pronto. O WhatsApp abre com tudo escrito: é só apertar enviar.
                  </p>
                </div>
              </div>
              <a href={linkWhatsApp(pedido.texto, escola)} target="_blank" rel="noopener noreferrer"
                className="btn-primary mt-6 min-h-14 w-full justify-center text-lg">
                <Send className="h-5 w-5" aria-hidden /> Enviar pedido pelo WhatsApp
              </a>
              <details className="mt-5 rounded-2xl border border-borda bg-superficie-2">
                <summary className="cursor-pointer list-none px-4 py-3 text-sm font-semibold text-conteudo">Ver a mensagem que vai ser enviada</summary>
                <pre className="whitespace-pre-wrap break-words px-4 pb-4 font-sans text-sm text-conteudo">{pedido.texto}</pre>
              </details>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" className="btn-secondary min-h-11" onClick={copiar}>
                  {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copiado ? 'Copiado' : 'Copiar mensagem'}
                </button>
                <button type="button" className="btn-ghost min-h-11" onClick={() => irPara('dados', 'conteudo')}>Corrigir dados</button>
                <button type="button" className="btn-ghost min-h-11" onClick={recomecar}>Fazer outro pedido</button>
              </div>
            </section>
            <Carrinho escola={escola} itens={itens} agora={agora} />
          </div>
        )}
      </main>

      <footer className="border-t border-borda bg-superficie">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-suave">
          <p><strong className="text-titulo">Nice Confecções</strong> · uniformes feitos na nossa confecção</p>
          <p>Retirada na Nice · Pix sem taxa · Sinal de 50%</p>
        </div>
      </footer>

      {etapa === 'pecas' && escola && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-borda bg-superficie shadow-[0_-8px_24px_-12px_rgb(0_0_0/0.25)]">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3">
            <span className="relative">
              <ShoppingBag className="h-7 w-7 text-marca-texto" aria-hidden />
              {pecas > 0 && <span className="num absolute -right-2 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-marca px-1 text-xs font-bold text-white">{pecas}</span>}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm text-suave">{pecas ? `${pecas} ${pecas === 1 ? 'peça' : 'peças'} no pedido` : 'Adicione as peças'}</p>
              <p className="num text-xl font-bold text-titulo">{moeda(total)}</p>
            </div>
            <button type="button" className="btn-primary min-h-12 px-6 text-base" disabled={!itens.length} onClick={() => irPara('dados', 'conteudo')}>
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** A regra que mais importa para o pai: até quando vale o preço atual e chega antes das aulas. */
function AvisoPrazo({ agora }: { agora: Date | null }) {
  const dias = agora ? diasAteLimite(agora) : null
  const dentro = agora ? dentroDoPrazoDasAulas(agora) : true
  const limite = dataLimiteTexto()
  return (
    <div className="rounded-3xl bg-white p-5 text-nice-900 shadow-xl sm:p-6">
      <div className="flex items-center gap-2 text-sm font-semibold text-nice-600">
        <CalendarClock className="h-5 w-5" aria-hidden /> Prazo e preço
      </div>
      <div className={clsx('mt-3 rounded-2xl p-4', dentro ? 'bg-nice-50 ring-2 ring-nice-400' : 'bg-nice-50')}>
        <p className="text-xs font-semibold text-nice-600">Pedidos até {limite}</p>
        <p className="mt-1 text-lg font-bold leading-snug">Preço atual e entrega antes da volta às aulas</p>
        {dentro && dias != null && (
          <p className="mt-2 inline-block rounded-full bg-nice-500 px-3 py-1 text-sm font-semibold text-white">
            {dias === 0 ? 'Último dia!' : `Faltam ${dias} ${dias === 1 ? 'dia' : 'dias'}`}
          </p>
        )}
      </div>
      <div className={clsx('mt-3 rounded-2xl p-4', !dentro ? 'bg-nice-50 ring-2 ring-nice-400' : 'border border-nice-100')}>
        <p className="text-xs font-semibold text-nice-600">A partir de 04/01</p>
        <p className="mt-1 font-semibold leading-snug">Preço reajustado de 2027 e entrega depois da volta às aulas, em até {DIAS_UTEIS_DEPOIS} dias úteis</p>
      </div>
    </div>
  )
}

function ComoFunciona() {
  const passos = [
    { icone: School, titulo: 'Escolha a escola', texto: 'As cores e as peças já aparecem certinhas.' },
    { icone: Shirt, titulo: 'Monte o pedido', texto: 'Tamanho, quantidade e o preço na hora.' },
    { icone: Send, titulo: 'Envie no WhatsApp', texto: 'O pedido vai escrito. Você paga só 50% agora.' },
  ]
  return (
    <section aria-label="Como funciona" className="grid gap-3 sm:grid-cols-3">
      {passos.map(({ icone: Icone, titulo, texto }, i) => (
        <div key={titulo} className="flex items-start gap-3 rounded-2xl border border-borda bg-superficie p-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-marca-suave text-marca-texto">
            <Icone className="h-5 w-5" aria-hidden />
          </span>
          <div>
            <p className="font-semibold text-titulo"><span className="text-marca-texto">{i + 1}.</span> {titulo}</p>
            <p className="text-sm text-suave">{texto}</p>
          </div>
        </div>
      ))}
    </section>
  )
}

function EscolherEscola({ atual, escolher }: { atual: Escola | null; escolher: (e: Escola) => void }) {
  const [busca, setBusca] = useState('')
  const lista = ESCOLAS.filter(e => `${e.nome} ${e.apelido ?? ''}`.toLowerCase().includes(busca.trim().toLowerCase()))
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-titulo">De qual escola é o uniforme?</h2>
          <p className="mt-1 text-suave">Toque na escola para ver as peças e os preços.</p>
        </div>
        <input type="search" aria-label="Buscar escola" placeholder="Buscar escola" className="input min-h-12 text-base sm:w-72"
          value={busca} onChange={e => setBusca(e.target.value)} />
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {lista.map(e => (
          <button key={e.id} type="button" onClick={() => escolher(e)}
            className={clsx('group flex flex-col overflow-hidden rounded-2xl border-2 bg-superficie text-left transition hover:-translate-y-0.5 hover:border-marca-borda hover:shadow-lg motion-reduce:transform-none',
              atual?.id === e.id ? 'border-marca' : 'border-borda')}>
            <div className="relative aspect-[4/3] w-full bg-superficie-3">
              {e.capa ? (
                <Image src={`/uniformes/${e.capa}.jpg`} alt="" fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-cover" />
              ) : (
                <DesenhoUniforme camiseta={e.camiseta[0]} inferior={e.inferior} className="h-full w-full p-3" />
              )}
              {e.camiseta.length > 1 && (
                <span className="absolute bottom-2 left-2 flex gap-1 rounded-full bg-superficie px-2 py-1" title={`${e.camiseta.length} cores de camiseta`}>
                  {e.camiseta.map(c => <span key={c} className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: amostra(c) }} />)}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col p-3">
              <span className="font-semibold leading-snug text-titulo">{e.nome}</span>
              {e.apelido && <span className="text-sm text-suave">&ldquo;{e.apelido}&rdquo;</span>}
              <span className="mt-auto pt-2 text-sm font-semibold text-marca-texto">Ver peças →</span>
            </div>
          </button>
        ))}
      </div>
      {!lista.length && <p className="mt-6 text-suave">Nenhuma escola com esse nome. Fale com a Nice pelo WhatsApp.</p>}
    </section>
  )
}

function Catalogo({ escola, adicionar, trocarEscola }: { escola: Escola; adicionar: (i: ItemCarrinho) => void; trocarEscola: () => void }) {
  const grupos = useMemo(() => {
    const m = new Map<string, Produto[]>()
    for (const p of produtosVisiveis()) m.set(p.grupo, [...(m.get(p.grupo) ?? []), p])
    return Array.from(m.entries())
  }, [])
  const temAsterisco = produtosVisiveis().some(p => p.semReajuste)
  const idGrupo = (g: string) => `grupo-${g.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-')}`

  return (
    <section>
      <div className="flex flex-col gap-4 rounded-3xl border border-borda bg-superficie p-4 sm:flex-row sm:items-center sm:p-5">
        <DesenhoUniforme camiseta={escola.camiseta[0]} inferior={escola.inferior} className="h-24 w-32 shrink-0 rounded-2xl bg-superficie-3 p-2" />
        <div className="min-w-0 flex-1">
          <h2 className="text-2xl font-bold leading-tight text-titulo">{escola.nome}</h2>
          <div className="mt-2 flex flex-wrap gap-2 text-sm">
            <Etiqueta cor={escola.camiseta[0]}>Camiseta {escola.camiseta.join(', ').toLowerCase()}</Etiqueta>
            <Etiqueta cor={escola.inferior}>Calças, bermudas e shorts-saia {(escola.inferior ?? 'cor a confirmar').toLowerCase()}</Etiqueta>
          </div>
        </div>
        <button type="button" className="btn-secondary min-h-11 self-start" onClick={trocarEscola}>Trocar escola</button>
      </div>

      <nav aria-label="Tipos de peça" className="sticky top-0 z-10 -mx-4 mt-4 overflow-x-auto bg-fundo px-4 py-3">
        <div className="flex gap-2">
          {grupos.map(([g]) => (
            <a key={g} href={`#${idGrupo(g)}`} className="shrink-0 rounded-full border border-borda-forte bg-superficie px-4 py-2 text-sm font-semibold text-conteudo hover:border-marca-borda">
              {g}
            </a>
          ))}
        </div>
      </nav>

      <p className="mt-2 rounded-xl bg-marca-suave px-4 py-3 text-sm text-conteudo">
        Ficou entre dois tamanhos? Escolha o maior: o uniforme vai durar o ano todo.
      </p>

      {grupos.map(([grupo, ps]) => (
        <div key={grupo} id={idGrupo(grupo)} className="mt-8 scroll-mt-20">
          <h3 className="mb-3 text-lg font-bold text-titulo">{grupo}</h3>
          <div className="grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
            {ps.map(p => <CartaoProduto key={p.chave} escola={escola} produto={p} adicionar={adicionar} />)}
          </div>
        </div>
      ))}
      {temAsterisco && (
        <p className="mt-8 text-sm text-suave">* Peça com preço sem reajuste. A Nice confirma se continua disponível.</p>
      )}
    </section>
  )
}

function Etiqueta({ cor, children }: { cor: string | null; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-superficie-2 px-3 py-1 text-conteudo">
      <span className="h-3 w-3 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: amostra(cor) }} aria-hidden />
      {children}
    </span>
  )
}

function CartaoProduto({ escola, produto, adicionar }: { escola: Escola; produto: Produto; adicionar: (i: ItemCarrinho) => void }) {
  const tamanhos = tamanhosDe(produto)
  const cores = coresDe(escola, produto)
  const [tamanho, setTamanho] = useState(tamanhos[0].tamanho)
  const [cor, setCor] = useState(cores[0])
  const [quantidade, setQuantidade] = useState(1)
  const [adicionado, setAdicionado] = useState(false)
  const foto = escola.fotos?.[produto.chave]
  const precoUnico = produto.valorUnico != null || produto.valorBody != null
  const id = `${escola.id}-${produto.chave}`
  const valor = precoDoTamanho(escola, produto, tamanho)

  function clicar() {
    adicionar({ chave: produto.chave, nome: produto.nome, tamanho, cor, quantidade, valor })
    setAdicionado(true)
    setQuantidade(1)
    window.setTimeout(() => setAdicionado(false), 1500)
  }

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-borda bg-superficie">
      <div className="relative aspect-square w-full bg-superficie-2">
        {foto ? (
          <Image src={`/uniformes/${foto}.jpg`} alt={`${produto.nome} da ${escola.nome}`} fill sizes="(min-width: 1024px) 25vw, 50vw" className="object-contain p-2" />
        ) : (
          <Desenho chave={produto.chave} cor={cor} className="h-full w-full p-5" />
        )}
        {produto.semReajuste && (
          <span className="absolute left-2 top-2 rounded-full bg-superficie px-2 py-0.5 text-xs font-semibold text-orange-700" title="Preço sem reajuste, disponibilidade a confirmar">
            a confirmar *
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-3">
        <div>
          <h4 className="font-semibold leading-snug text-titulo">{produto.nome}</h4>
          <p className="num text-lg font-bold text-marca-texto">{moeda(valor)}</p>
          {!precoUnico && menorPreco(escola, produto) < valor && <p className="text-xs text-suave">a partir de {moeda(menorPreco(escola, produto))}</p>}
        </div>
        {cores.length > 1 ? (
          <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label={`Cor de ${produto.nome}`}>
            {cores.map(c => (
              <button key={c} type="button" role="radio" aria-checked={cor === c} aria-label={c} title={c} onClick={() => setCor(c)}
                className={clsx('h-8 w-8 rounded-full border-2 transition', cor === c ? 'border-marca ring-2 ring-marca-borda' : 'border-borda-forte')}
                style={{ backgroundColor: amostra(c) }} />
            ))}
          </div>
        ) : cores[0] ? (
          <p className="flex items-center gap-2 text-xs text-suave">
            <span className="h-3 w-3 shrink-0 rounded-full border border-black/20" style={{ backgroundColor: amostra(cores[0]) }} aria-hidden />
            {cores[0]}
          </p>
        ) : null}
        <div className="mt-auto space-y-2 pt-1">
          <select id={`tam-${id}`} aria-label={`Tamanho de ${produto.nome}`} className="input min-h-11 text-base" value={tamanho} onChange={e => setTamanho(e.target.value)}>
            {tamanhos.map(t => (
              <option key={t.tamanho} value={t.tamanho}>
                Tam. {t.tamanho}
              </option>
            ))}
          </select>
          <div className="flex items-center justify-between rounded-xl border border-borda-forte">
            <button type="button" className="btn-icone h-11 w-11 justify-center text-conteudo" aria-label="Menos um" onClick={() => setQuantidade(q => Math.max(1, q - 1))}>
              <Minus className="h-4 w-4" aria-hidden />
            </button>
            <span className="num font-semibold" aria-live="polite">{quantidade}</span>
            <button type="button" className="btn-icone h-11 w-11 justify-center text-conteudo" aria-label="Mais um" onClick={() => setQuantidade(q => Math.min(20, q + 1))}>
              <Plus className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <button type="button" className="btn-primary min-h-11 w-full justify-center" onClick={clicar} aria-label={`Adicionar ${produto.nome}`}>
            {adicionado ? <><Check className="h-4 w-4" aria-hidden /> Adicionado</> : <><Plus className="h-4 w-4" aria-hidden /> Adicionar</>}
          </button>
        </div>
      </div>
    </article>
  )
}

function Carrinho({ escola, itens, mudarQuantidade, agora }: {
  escola: Escola; itens: ItemCarrinho[]; mudarQuantidade?: (i: number, d: number) => void; agora: Date | null
}) {
  const total = totalDe(itens)
  return (
    <aside className="card h-fit p-5 lg:sticky lg:top-4">
      <h2 className="text-lg font-bold text-titulo">Seu pedido</h2>
      <p className="text-sm text-suave">{escola.nome}</p>
      <ul className="mt-3 divide-y divide-borda">
        {itens.map((x, i) => (
          <li key={`${x.chave}-${x.tamanho}-${x.cor}`} className="flex items-center gap-3 py-3 text-sm">
            <Desenho chave={x.chave} cor={x.cor} className="h-10 w-10 shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="font-medium text-conteudo">{x.quantidade}× {x.nome}</p>
              <p className="text-suave">{x.cor ? `${x.cor.toLowerCase()} · ` : ''}tam. {x.tamanho}</p>
            </div>
            {mudarQuantidade && (
              <div className="flex items-center">
                <button type="button" className="btn-icone text-suave" aria-label={`Tirar um ${x.nome}`} onClick={() => mudarQuantidade(i, -1)}>
                  {x.quantidade === 1 ? <Trash2 className="h-4 w-4" aria-hidden /> : <Minus className="h-4 w-4" aria-hidden />}
                </button>
                <button type="button" className="btn-icone text-suave" aria-label={`Mais um ${x.nome}`} onClick={() => mudarQuantidade(i, 1)}>
                  <Plus className="h-4 w-4" aria-hidden />
                </button>
              </div>
            )}
            <span className="num font-semibold text-conteudo">{moeda(x.valor * x.quantidade)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-baseline justify-between border-t border-borda pt-3">
        <span className="font-semibold text-conteudo">Total</span>
        <span className="num text-2xl font-bold text-titulo">{moeda(total)}</span>
      </div>
      <p className="mt-1 text-right text-sm text-suave">Sinal de 50% no Pix: <span className="num font-semibold text-conteudo">{moeda(sinalDe(total))}</span></p>
      {agora && (
        <p className="mt-4 flex gap-2 rounded-xl bg-marca-suave p-3 text-sm text-conteudo">
          <CalendarClock className="mt-0.5 h-4 w-4 shrink-0 text-marca-texto" aria-hidden />
          <span>Entrega {textoPrazo(agora)}.</span>
        </p>
      )}
    </aside>
  )
}

function Campo({ id, rotulo, valor, mudar, obrigatorio, tipo = 'text', placeholder, autoComplete }: {
  id: string; rotulo: string; valor: string; mudar: (v: string) => void; obrigatorio?: boolean; tipo?: string; placeholder?: string; autoComplete?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{rotulo}</label>
      <input id={id} type={tipo} className="input min-h-12 text-base" value={valor} required={obrigatorio} placeholder={placeholder}
        autoComplete={autoComplete} onChange={e => mudar(e.target.value)} />
    </div>
  )
}
