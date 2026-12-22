'use client'
import { useMemo, useState } from 'react'
import Image from 'next/image'
import clsx from 'clsx'
import { ArrowLeft, Check, Copy, Minus, Plus, Send, ShoppingBag, Trash2 } from 'lucide-react'
import {
  CHAVE_PIX, ESCOLAS, FORMAS_SINAL, MAX_PARCELAS, sinalDe, textoPrazo, valorNaForma, amostra, coresDe, linkWhatsApp, menorPreco, mensagemDoPedido, numeroDoPedido,
  precoDoTamanho, produtosVisiveis, tamanhosDe, totalDe,
  type DadosCliente, type Escola, type FormaSinal, type ItemCarrinho, type Produto,
} from '@/lib/uniformes/catalogo'

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const valorCurto = (v: number) => v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })

type Etapa = 'escola' | 'pecas' | 'dados' | 'enviar'
const ETAPAS: { id: Etapa; rotulo: string }[] = [
  { id: 'escola', rotulo: 'Escola' },
  { id: 'pecas', rotulo: 'Peças' },
  { id: 'dados', rotulo: 'Seus dados' },
  { id: 'enviar', rotulo: 'Enviar' },
]

const CLIENTE_VAZIO: DadosCliente = { responsavel: '', telefone: '', aluno: '', turma: '', formaSinal: 'Pix', parcelas: 1, observacoes: '' }

export default function PedidoUniformes() {
  const [etapa, setEtapa] = useState<Etapa>('escola')
  const [escola, setEscola] = useState<Escola | null>(null)
  const [itens, setItens] = useState<ItemCarrinho[]>([])
  const [cliente, setCliente] = useState<DadosCliente>(CLIENTE_VAZIO)
  const [pedido, setPedido] = useState<{ numero: string; texto: string } | null>(null)
  const [copiado, setCopiado] = useState(false)

  const total = totalDe(itens)
  const pecas = itens.reduce((s, i) => s + i.quantidade, 0)

  function irPara(e: Etapa) {
    setEtapa(e)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  function escolher(e: Escola) {
    if (escola?.id !== e.id) setItens([])
    setEscola(e)
    irPara('pecas')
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
    const agora = new Date()
    const numero = numeroDoPedido(agora)
    setPedido({ numero, texto: mensagemDoPedido(numero, escola, itens, cliente, agora) })
    setCopiado(false)
    irPara('enviar')
  }

  async function copiar() {
    if (!pedido) return
    try {
      await navigator.clipboard.writeText(pedido.texto)
      setCopiado(true)
    } catch { /* navegador sem permissão: o botão do WhatsApp continua funcionando */ }
  }

  function recomecar() {
    setEscola(null); setItens([]); setCliente(CLIENTE_VAZIO); setPedido(null)
    irPara('escola')
  }

  const indiceEtapa = ETAPAS.findIndex(x => x.id === etapa)

  return (
    <div className="min-h-screen bg-fundo pb-28">
      <header className="bg-nice-800 text-white">
        <div className="mx-auto max-w-5xl px-4 py-5 sm:py-8">
          <p className="text-sm font-semibold text-nice-200">Nice Confecções</p>
          <h1 className="mt-1 text-2xl font-bold leading-tight sm:text-4xl">Uniforme escolar sem fila</h1>
          <p className="mt-2 max-w-xl text-sm text-nice-100 sm:text-base">
            Escolha a escola, monte o pedido com os tamanhos certos e veja o valor na hora. No final, o pedido vai pronto pro WhatsApp da Nice.
          </p>
          <ol className="mt-4 flex flex-wrap gap-2 text-sm" aria-label="Etapas do pedido">
            {ETAPAS.map((x, i) => (
              <li
                key={x.id}
                aria-current={x.id === etapa ? 'step' : undefined}
                className={clsx(
                  'rounded-full px-3 py-1 font-semibold',
                  x.id === etapa ? 'bg-white text-nice-800' : i < indiceEtapa ? 'bg-nice-600 text-white' : 'bg-nice-700 text-nice-100',
                )}
              >
                {i + 1}. {x.rotulo}
              </li>
            ))}
          </ol>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6">
        {etapa === 'escola' && <EscolherEscola atual={escola} escolher={escolher} />}

        {etapa === 'pecas' && escola && (
          <Catalogo escola={escola} adicionar={adicionar} trocarEscola={() => irPara('escola')} />
        )}

        {etapa === 'dados' && escola && (
          <form onSubmit={finalizar} className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="card">
              <h2 className="text-xl font-bold text-titulo">Para quem é o pedido?</h2>
              <p className="mt-1 text-sm text-suave">Usamos isso para avisar quando o uniforme ficar pronto.</p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <Campo id="responsavel" rotulo="Nome do responsável" valor={cliente.responsavel} autoComplete="name"
                  mudar={v => setCliente(c => ({ ...c, responsavel: v }))} obrigatorio />
                <Campo id="telefone" rotulo="WhatsApp" valor={cliente.telefone} autoComplete="tel" tipo="tel" placeholder="(44) 99999-9999"
                  mudar={v => setCliente(c => ({ ...c, telefone: v }))} obrigatorio />
                <Campo id="aluno" rotulo="Nome do aluno" valor={cliente.aluno}
                  mudar={v => setCliente(c => ({ ...c, aluno: v }))} obrigatorio />
                <Campo id="turma" rotulo="Turma ou série" valor={cliente.turma} placeholder="Ex.: 3º ano B"
                  mudar={v => setCliente(c => ({ ...c, turma: v }))} />
                <div className="sm:col-span-2">
                  <span className="label">Sinal de 50% para confirmar o pedido</span>
                  <div className="grid gap-2 sm:grid-cols-3" role="radiogroup" aria-label="Como vai pagar o sinal">
                    {FORMAS_SINAL.map(f => (
                      <button
                        key={f}
                        type="button"
                        role="radio"
                        aria-checked={cliente.formaSinal === f}
                        onClick={() => setCliente(c => ({ ...c, formaSinal: f as FormaSinal, parcelas: 1 }))}
                        className={clsx(
                          'min-h-14 rounded-xl border px-4 py-2 text-left text-sm transition-colors',
                          cliente.formaSinal === f ? 'border-marca-borda bg-marca-suave text-marca-texto' : 'border-borda-forte bg-superficie text-conteudo',
                        )}
                      >
                        <span className="block font-semibold">{f}</span>
                        <span className="num block">{moeda(valorNaForma(sinalDe(total), f as FormaSinal, 1))}</span>
                      </button>
                    ))}
                  </div>
                  {cliente.formaSinal === 'Cartão de crédito' && (
                    <div className="mt-3">
                      <label htmlFor="parcelas" className="label">Parcelas</label>
                      <select id="parcelas" className="input min-h-11 text-base sm:w-72" value={cliente.parcelas}
                        onChange={e => setCliente(c => ({ ...c, parcelas: Number(e.target.value) }))}>
                        {Array.from({ length: MAX_PARCELAS }, (_, i) => i + 1).map(n => {
                          const v = valorNaForma(sinalDe(total), 'Cartão de crédito', n)
                          return <option key={n} value={n}>{n === 1 ? `À vista · ${moeda(v)}` : `${n}x de ${moeda(Math.ceil((v / n) * 100) / 100)} · ${moeda(v)}`}</option>
                        })}
                      </select>
                    </div>
                  )}
                  <p className="mt-2 text-sm text-suave">
                    O sinal é metade do pedido. O restante, <span className="num">{moeda(total - sinalDe(total))}</span>, é pago na entrega.
                    {cliente.formaSinal === 'Pix'
                      ? <> Chave Pix: <strong className="num text-conteudo">{CHAVE_PIX}</strong>.</>
                      : <> O pagamento no cartão é feito pelo link que a Nice manda no WhatsApp.</>}
                  </p>
                  <p className="mt-1 text-sm text-suave">Entrega: {textoPrazo(new Date())}.</p>
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="observacoes" className="label">Observações</label>
                  <textarea id="observacoes" rows={2} className="input text-base" placeholder="Ex.: separar em sacolas com o nome de cada filho"
                    value={cliente.observacoes} onChange={e => setCliente(c => ({ ...c, observacoes: e.target.value }))} />
                </div>
              </div>
              <div className="mt-6 flex flex-wrap justify-between gap-3">
                <button type="button" className="btn-secondary min-h-11" onClick={() => irPara('pecas')}>
                  <ArrowLeft className="h-4 w-4" aria-hidden /> Voltar às peças
                </button>
                <button type="submit" className="btn-primary min-h-11">Finalizar pedido</button>
              </div>
            </div>
            <Carrinho escola={escola} itens={itens} mudarQuantidade={mudarQuantidade} />
          </form>
        )}

        {etapa === 'enviar' && escola && pedido && (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="card">
              <h2 className="text-xl font-bold text-titulo">Pedido {pedido.numero} pronto para enviar</h2>
              <p className="mt-1 text-sm text-suave">
                Toque no botão abaixo. O WhatsApp abre com o pedido já escrito, é só apertar enviar.
              </p>
              <a
                href={linkWhatsApp(pedido.texto, escola)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-5 min-h-12 w-full justify-center text-base sm:w-auto"
              >
                <Send className="h-5 w-5" aria-hidden /> Enviar pedido pelo WhatsApp
              </a>
              <div className="mt-5 rounded-2xl border border-borda bg-superficie-2 p-4">
                <p className="mb-2 text-xs font-semibold text-suave">Mensagem que vai no WhatsApp</p>
                <pre className="whitespace-pre-wrap break-words font-sans text-sm text-conteudo">{pedido.texto}</pre>
              </div>
              <div className="mt-4 flex flex-wrap gap-3">
                <button type="button" className="btn-secondary min-h-11" onClick={copiar}>
                  {copiado ? <Check className="h-4 w-4" aria-hidden /> : <Copy className="h-4 w-4" aria-hidden />}
                  {copiado ? 'Copiado' : 'Copiar mensagem'}
                </button>
                <button type="button" className="btn-ghost min-h-11" onClick={() => irPara('dados')}>Corrigir dados</button>
                <button type="button" className="btn-ghost min-h-11" onClick={recomecar}>Fazer outro pedido</button>
              </div>
            </div>
            <Carrinho escola={escola} itens={itens} />
          </div>
        )}
      </main>

      {etapa === 'pecas' && escola && (
        <div className="fixed inset-x-0 bottom-0 z-20 border-t border-borda bg-superficie">
          <div className="mx-auto flex max-w-5xl items-center gap-3 px-4 py-3">
            <ShoppingBag className="h-6 w-6 shrink-0 text-marca-texto" aria-hidden />
            <div className="min-w-0 flex-1">
              <p className="text-sm text-suave">{pecas ? `${pecas} ${pecas === 1 ? 'peça' : 'peças'}` : 'Nenhuma peça ainda'}</p>
              <p className="num text-lg font-bold text-titulo">{moeda(total)}</p>
            </div>
            <button type="button" className="btn-primary min-h-11" disabled={!itens.length} onClick={() => irPara('dados')}>
              Continuar
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function EscolherEscola({ atual, escolher }: { atual: Escola | null; escolher: (e: Escola) => void }) {
  return (
    <section>
      <h2 className="text-xl font-bold text-titulo">De qual escola é o uniforme?</h2>
      <p className="mt-1 text-sm text-suave">Os preços e as cores aparecem de acordo com a escola.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {ESCOLAS.map(e => (
          <button
            key={e.id}
            type="button"
            onClick={() => escolher(e)}
            className={clsx(
              'flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-superficie p-4 text-left transition-colors hover:border-marca-borda',
              atual?.id === e.id ? 'border-marca-borda bg-marca-suave' : 'border-borda',
            )}
          >
            <span className="flex w-11 shrink-0 flex-wrap gap-1" aria-hidden>
              {[...e.camiseta.slice(0, 4), e.inferior].map((c, i) => (
                <span key={i} className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: amostra(c) }} />
              ))}
            </span>
            <span className="min-w-0">
              <span className="block font-semibold leading-snug text-titulo">{e.nome}</span>
              <span className="block text-sm text-suave">Camiseta {e.camiseta.join(', ').toLowerCase()}</span>
            </span>
          </button>
        ))}
      </div>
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

  return (
    <section>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="text-xl font-bold text-titulo">{escola.nome}</h2>
          <p className="mt-1 text-sm text-suave">
            Camiseta: {escola.camiseta.join(', ').toLowerCase()} · Calças, bermudas, shorts-saia e blusas: {(escola.inferior ?? 'cor a confirmar').toLowerCase()}
          </p>
        </div>
        <button type="button" className="btn-ghost min-h-11" onClick={trocarEscola}>Trocar escola</button>
      </div>
      <p className="mt-3 rounded-xl bg-marca-suave px-4 py-3 text-sm text-conteudo">
        Ficou entre dois tamanhos? Escolha o maior: o uniforme vai durar o ano todo.
      </p>
      {grupos.map(([grupo, ps]) => (
        <div key={grupo} className="mt-6">
          <h3 className="mb-3 text-sm font-semibold text-suave">{grupo}</h3>
          <div className="grid gap-3 md:grid-cols-2">
            {ps.map(p => <CartaoProduto key={p.chave} escola={escola} produto={p} adicionar={adicionar} />)}
          </div>
        </div>
      ))}
      {temAsterisco && (
        <p className="mt-6 text-sm text-suave">* Preço anterior, sem reajuste. A Nice confirma se a peça continua disponível.</p>
      )}
    </section>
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

  function clicar() {
    adicionar({ chave: produto.chave, nome: produto.nome, tamanho, cor, quantidade, valor: precoDoTamanho(escola, produto, tamanho) })
    setAdicionado(true)
    setQuantidade(1)
    window.setTimeout(() => setAdicionado(false), 1500)
  }

  return (
    <div className="flex gap-3 rounded-2xl border border-borda bg-superficie p-3">
      {foto ? (
        <Image src={`/uniformes/${foto}.jpg`} alt={`${produto.nome} da ${escola.nome}`} width={88} height={110}
          className="h-[110px] w-[88px] shrink-0 rounded-xl bg-white object-contain" />
      ) : (
        <div className="flex h-[110px] w-[88px] shrink-0 items-center justify-center rounded-xl bg-superficie-3 p-2 text-center text-xs text-suave">
          Foto em breve
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <p className="font-semibold leading-snug text-titulo">
            {produto.nome}{produto.semReajuste && <span className="text-orange-700" title="Preço anterior, sem reajuste"> *</span>}
          </p>
          <p className="num text-sm font-bold text-marca-texto">
            {precoUnico ? moeda(menorPreco(escola, produto)) : `a partir de ${moeda(menorPreco(escola, produto))}`}
          </p>
        </div>
        {cores.length > 1 ? (
          <select id={`cor-${id}`} aria-label={`Cor de ${produto.nome}`} className="input min-h-11 text-base" value={cor} onChange={e => setCor(e.target.value)}>
            {cores.map(c => <option key={c}>{c}</option>)}
          </select>
        ) : (
          <p className="flex items-center gap-2 text-sm text-suave">
            {cores[0] && <span className="h-3 w-3 rounded-full border border-black/20" style={{ backgroundColor: amostra(cores[0]) }} aria-hidden />}
            {cores[0] || 'Padrão da escola'}
          </p>
        )}
        <div className="flex gap-2">
          <select id={`tam-${id}`} aria-label={`Tamanho de ${produto.nome}`} className="input min-h-11 flex-1 text-base" value={tamanho} onChange={e => setTamanho(e.target.value)}>
            {tamanhos.map(t => (
              <option key={t.tamanho} value={t.tamanho}>
                {precoUnico ? t.tamanho : `${t.tamanho} · ${valorCurto(precoDoTamanho(escola, produto, t.tamanho))}`}
              </option>
            ))}
          </select>
          <select id={`qtd-${id}`} aria-label={`Quantidade de ${produto.nome}`} className="input min-h-11 w-20 text-base" value={quantidade} onChange={e => setQuantidade(Number(e.target.value))}>
            {[1, 2, 3, 4, 5, 6, 8, 10].map(n => <option key={n} value={n}>{n}</option>)}
          </select>
        </div>
        <button type="button" className="btn-primary min-h-11" onClick={clicar}>
          {adicionado ? <><Check className="h-4 w-4" aria-hidden /> Adicionado</> : <><Plus className="h-4 w-4" aria-hidden /> Adicionar</>}
        </button>
      </div>
    </div>
  )
}

function Carrinho({ escola, itens, mudarQuantidade }: { escola: Escola; itens: ItemCarrinho[]; mudarQuantidade?: (i: number, d: number) => void }) {
  return (
    <aside className="card h-fit p-5">
      <h2 className="text-lg font-bold text-titulo">Seu pedido</h2>
      <p className="text-sm text-suave">{escola.nome}</p>
      <ul className="mt-3 divide-y divide-borda">
        {itens.map((x, i) => (
          <li key={`${x.chave}-${x.tamanho}-${x.cor}`} className="flex items-center gap-2 py-2 text-sm">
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
        <span className="num text-xl font-bold text-titulo">{moeda(totalDe(itens))}</span>
      </div>
      <p className="mt-1 text-right text-sm text-suave">Sinal de 50% no Pix: <span className="num">{moeda(sinalDe(totalDe(itens)))}</span></p>
    </aside>
  )
}

function Campo({ id, rotulo, valor, mudar, obrigatorio, tipo = 'text', placeholder, autoComplete }: {
  id: string; rotulo: string; valor: string; mudar: (v: string) => void; obrigatorio?: boolean; tipo?: string; placeholder?: string; autoComplete?: string
}) {
  return (
    <div>
      <label htmlFor={id} className="label">{rotulo}</label>
      <input id={id} type={tipo} className="input min-h-11 text-base" value={valor} required={obrigatorio} placeholder={placeholder}
        autoComplete={autoComplete} onChange={e => mudar(e.target.value)} />
    </div>
  )
}
