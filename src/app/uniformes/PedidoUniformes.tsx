'use client'
// Site público de pedidos de uniformes (/uniformes). Visual "Cores da escola", planejado em
// 23/12/2026 com um time de especialistas (ver CHANGELOG). Regras de desenho:
// - uma decisão por vez: o cartão da peça só mostra foto e preço; tamanho, cor e quantidade
//   ficam numa folha que sobe de baixo;
// - o botão voltar do celular volta uma tela (history.pushState) e o pedido fica salvo no
//   aparelho (localStorage), porque o Android costuma fechar a aba quando a pessoa vai ao WhatsApp;
// - nenhum jargão: "metade agora" em vez de "sinal"; a taxa do cartão aparece em reais.
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertCircle, ArrowLeft, CalendarClock, Check, ChevronRight, Copy, Minus, Plus, Search, Send, Shirt, ShoppingBag, X,
} from 'lucide-react'
import {
  CHAVE_PIX, TITULAR_PIX, DIAS_UTEIS_DEPOIS, ESCOLAS, IDADE_DO_TAMANHO, MAX_PARCELAS, amostra, coresDe, corDaEscola, dataLimiteTexto,
  dentroDoPrazoDasAulas, diasAteLimite, linkWhatsApp, menorPreco, mensagemDoPedido, numeroDoPedido, precoDoTamanho,
  produtosVisiveis, sinalDe, tamanhoPelaIdade, tamanhosDe, textoPrazo, totalDe, valorNaForma,
  type DadosCliente, type Escola, type FormaSinal, type ItemCarrinho, type Produto,
} from '@/lib/uniformes/catalogo'
import { Desenho } from './Desenho'

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
const CHAVE_SALVO = 'nice-uniformes-v1'

type Tela = 'inicio' | 'pecas' | 'dados' | 'pagamento' | 'pronto'
type Folha = null | { tipo: 'peca'; chave: string } | { tipo: 'sacola' }
type EstadoHistorico = { tela: Tela; folha: Folha }

const PASSO: Partial<Record<Tela, number>> = { pecas: 1, dados: 2, pagamento: 3 }
const TITULO_PASSO: Partial<Record<Tela, string>> = { pecas: 'Escolher as peças', dados: 'Seus dados', pagamento: 'Pagamento' }

/** Explicação curta dos tecidos, para quem não conhece o nome. */
const EXPLICA_GRUPO: Record<string, string> = {
  Helanca: 'Malha mais grossinha, boa para o frio',
  Tactel: 'Tecido leve, que seca rápido',
  'Moletom e shorts-saia': 'Moletom quentinho e shorts-saia',
}

const CLIENTE_VAZIO: DadosCliente = { responsavel: '', telefone: '', aluno: '', turma: '', formaSinal: 'Pix', parcelas: 1, observacoes: '' }

/** "Agora" só depois de montar no navegador: o HTML do servidor não pode depender do relógio de quem abre. */
function useAgora(): Date | null {
  const [agora, setAgora] = useState<Date | null>(null)
  useEffect(() => { setAgora(new Date()) }, [])
  return agora
}

function mascaraTelefone(v: string): string {
  const d = v.replace(/\D/g, '').slice(0, 11)
  if (d.length <= 2) return d.length ? `(${d}` : ''
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
}

const fotoDe = (escola: Escola, chave: string) => escola.fotos?.[chave]
const produtoPorChave = (chave: string) => produtosVisiveis().find(p => p.chave === chave)

/** As variáveis de cor da escola, aplicadas no contêiner. */
function estiloEscola(e: Escola | null): React.CSSProperties | undefined {
  if (!e) return undefined
  const c = corDaEscola(e)
  return { '--e-fundo': c.fundo, '--e-texto': c.texto, '--e-friso': c.friso } as React.CSSProperties
}

function Peca({ escola, chave, cor }: { escola: Escola; chave: string; cor: string }) {
  const foto = fotoDe(escola, chave)
  // eslint-disable-next-line @next/next/no-img-element
  if (foto) return <img src={`/uniformes/recorte/${foto}.webp`} alt="" loading="lazy" decoding="async" />
  return <Desenho chave={chave} cor={cor} />
}

export default function PedidoUniformes() {
  const [tela, setTela] = useState<Tela>('inicio')
  const [folha, setFolha] = useState<Folha>(null)
  const [escola, setEscola] = useState<Escola | null>(null)
  const [itens, setItens] = useState<ItemCarrinho[]>([])
  const [cliente, setCliente] = useState<DadosCliente>(CLIENTE_VAZIO)
  const [numero, setNumero] = useState<string | null>(null)
  const [enviado, setEnviado] = useState(false)
  const [aviso, setAviso] = useState<string | null>(null)
  const [anuncio, setAnuncio] = useState('')
  const [pulo, setPulo] = useState(0)
  const [digitando, setDigitando] = useState(false)
  const [pronto, setPronto] = useState(false)
  const agora = useAgora()
  const tituloRef = useRef<HTMLHeadingElement>(null)

  const total = totalDe(itens)
  const pecas = itens.reduce((s, i) => s + i.quantidade, 0)

  // ---- Navegação com o botão voltar do celular ---------------------------------------
  const aplicar = useCallback((s: EstadoHistorico | null) => {
    setTela(s?.tela ?? 'inicio')
    setFolha(s?.folha ?? null)
  }, [])

  function ir(t: Tela, f: Folha = null) {
    const s: EstadoHistorico = { tela: t, folha: f }
    window.history.pushState(s, '')
    const mudouTela = t !== tela
    aplicar(s)
    if (mudouTela) {
      window.scrollTo({ top: 0 })
      requestAnimationFrame(() => tituloRef.current?.focus({ preventScroll: true }))
    }
  }
  const voltar = useCallback(() => window.history.back(), [])

  useEffect(() => {
    const aoVoltar = (e: PopStateEvent) => aplicar(e.state as EstadoHistorico | null)
    window.addEventListener('popstate', aoVoltar)
    return () => window.removeEventListener('popstate', aoVoltar)
  }, [aplicar])

  // ---- Restaura o pedido salvo no aparelho (e o link ?escola=ciclo) ---------------------
  useEffect(() => {
    let t: Tela = 'inicio'
    let escolaSalva: Escola | null = null
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_SALVO) || 'null')
      if (salvo) {
        escolaSalva = ESCOLAS.find(x => x.id === salvo.escola) ?? null
        if (escolaSalva) {
          setEscola(escolaSalva)
          setItens(Array.isArray(salvo.itens) ? salvo.itens : [])
          if (['pecas', 'dados', 'pagamento'].includes(salvo.tela)) t = salvo.tela
          if (salvo.numero) setNumero(salvo.numero)
        }
        if (salvo.cliente) setCliente({ ...CLIENTE_VAZIO, ...salvo.cliente })
      }
    } catch { /* sem storage: começa do zero */ }
    const pedida = new URLSearchParams(window.location.search).get('escola')
    const e = pedida ? ESCOLAS.find(x => x.id === pedida) : undefined
    if (e) {
      if (escolaSalva?.id !== e.id) { setItens([]); setNumero(null); t = 'pecas' }
      setEscola(e)
      if (t === 'inicio') t = 'pecas'
    }
    // Uma entrada "início" por baixo, para o voltar da primeira tela não sair do site.
    // Depois de um tique: o roteador do Next grava o estado dele no histórico num efeito que roda
    // DEPOIS deste, e as nossas entradas precisam herdar esse estado (sem ele, o voltar recarrega a página).
    const tela0 = t
    window.setTimeout(() => {
      window.history.replaceState({ tela: 'inicio', folha: null }, '')
      if (tela0 !== 'inicio') window.history.pushState({ tela: tela0, folha: null }, '')
    }, 0)
    setTela(t)
    setPronto(true)
  }, [])

  useEffect(() => {
    if (!pronto) return
    try {
      localStorage.setItem(CHAVE_SALVO, JSON.stringify({ escola: escola?.id, itens, cliente, tela, numero }))
    } catch { /* sem storage */ }
  }, [pronto, escola, itens, cliente, tela, numero])

  // Esconde a barra fixa enquanto o teclado está aberto (no Android ela subiria junto).
  useEffect(() => {
    const entrou = (e: FocusEvent) => setDigitando(
      (e.target instanceof HTMLInputElement && e.target.type !== 'radio') || e.target instanceof HTMLTextAreaElement,
    )
    const saiu = () => setDigitando(false)
    document.addEventListener('focusin', entrou)
    document.addEventListener('focusout', saiu)
    return () => { document.removeEventListener('focusin', entrou); document.removeEventListener('focusout', saiu) }
  }, [])

  // Folha aberta: a página de trás não rola.
  useEffect(() => {
    document.body.style.overflow = folha ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [folha])

  useEffect(() => {
    if (!aviso) return
    const t = window.setTimeout(() => setAviso(null), 3200)
    return () => window.clearTimeout(t)
  }, [aviso])

  // ---- Ações ---------------------------------------------------------------------------
  function escolher(e: Escola) {
    if (escola?.id !== e.id) { setItens([]); setNumero(null); setEnviado(false) }
    setEscola(e)
    ir('pecas')
  }

  function adicionar(item: ItemCarrinho) {
    setItens(atual => {
      const i = atual.findIndex(x => x.chave === item.chave && x.tamanho === item.tamanho && x.cor === item.cor)
      if (i < 0) return [...atual, item]
      return atual.map((x, j) => (j === i ? { ...x, quantidade: x.quantidade + item.quantidade } : x))
    })
    const novoTotal = pecas + item.quantidade
    const nome = `${item.nome}${item.cor ? ` ${item.cor.toLowerCase()}` : ''}, tamanho ${item.tamanho}`
    setAviso(`${item.quantidade > 1 ? `${item.quantidade} × ` : ''}${item.nome} tam. ${item.tamanho} foi para a sacola`)
    setAnuncio(`${nome} adicionada. ${novoTotal} ${novoTotal === 1 ? 'peça' : 'peças'} no pedido.`)
    setPulo(p => p + 1)
    setNumero(null); setEnviado(false)
    try { navigator.vibrate?.(20) } catch { /* sem vibração */ }
    voltar()
  }

  function mudarQuantidade(i: number, delta: number) {
    setItens(atual => atual.flatMap((x, j) => {
      if (j !== i) return [x]
      const q = x.quantidade + delta
      return q <= 0 ? [] : [{ ...x, quantidade: q }]
    }))
    setNumero(null); setEnviado(false)
  }

  function continuarDaSacola() {
    // A folha some do histórico: o voltar da tela de dados cai nas peças, não na sacola.
    window.history.replaceState({ tela: 'pecas', folha: null }, '')
    setFolha(null)
    ir('dados')
  }

  function irParaPagamento() {
    if (!numero) setNumero(numeroDoPedido(new Date()))
    ir('pagamento')
  }

  function outroPedido() {
    setItens([]); setNumero(null); setEnviado(false)
    setCliente(c => ({ ...CLIENTE_VAZIO, responsavel: c.responsavel, telefone: c.telefone }))
    setEscola(null)
    ir('inicio')
  }

  const mensagem = useMemo(() => {
    if (!escola || !numero || !itens.length) return ''
    return mensagemDoPedido(numero, escola, itens, cliente, agora ?? new Date())
  }, [escola, numero, itens, cliente, agora])

  const produtoAberto = folha?.tipo === 'peca' ? produtoPorChave(folha.chave) : undefined

  return (
    <div className={`uni${digitando ? ' digitando' : ''}`} style={estiloEscola(escola)}>
      <div className="sr" role="status" aria-live="polite">{anuncio}</div>

      {tela === 'inicio' && <Inicio agora={agora} escolher={escolher} tituloRef={tituloRef} />}

      {tela !== 'inicio' && escola && (
        <>
          <header className="cab">
            <div className="miolo">
              <button type="button" className="voltar toque" onClick={voltar}>
                <ArrowLeft size={22} aria-hidden /> Voltar
              </button>
              <div className="cab-texto">
                <b>{escola.nome}</b>
                {PASSO[tela] && <span>Passo {PASSO[tela]} de 3 · {TITULO_PASSO[tela]}</span>}
                {tela === 'pronto' && <span>Pedido pronto</span>}
              </div>
            </div>
            <div className="cab-barra" style={{ transform: `scaleX(${tela === 'pronto' ? 1 : (PASSO[tela] ?? 0) / 3})` }} aria-hidden />
          </header>

          <main key={tela} className="tela miolo" style={{ paddingBottom: tela === 'pecas' ? 120 : 40 }}>
            {tela === 'pecas' && (
              <Catalogo escola={escola} itens={itens} agora={agora} tituloRef={tituloRef}
                abrir={chave => ir('pecas', { tipo: 'peca', chave })} />
            )}
            {tela === 'dados' && (
              <Dados cliente={cliente} setCliente={setCliente} vazio={!itens.length} tituloRef={tituloRef}
                continuar={irParaPagamento} voltarPecas={voltar} />
            )}
            {tela === 'pagamento' && (
              <Pagamento escola={escola} itens={itens} cliente={cliente} setCliente={setCliente} agora={agora}
                mensagem={mensagem} tituloRef={tituloRef}
                enviar={() => { setEnviado(true); window.setTimeout(() => ir('pronto'), 400) }} />
            )}
            {tela === 'pronto' && (
              <Pronto numero={numero} total={total} cliente={cliente} agora={agora} mensagem={mensagem} escola={escola}
                enviado={enviado} tituloRef={tituloRef} outroPedido={outroPedido} />
            )}
          </main>
        </>
      )}

      {tela === 'pecas' && escola && pecas > 0 && (
        <div className="barra">
          <div className="miolo">
            <span key={pulo} className={`barra-sacola${pulo ? ' pulou' : ''}`} aria-hidden>
              <ShoppingBag size={24} />
              <span className="barra-cont num">{pecas}</span>
            </span>
            <div className="barra-texto">
              <span>{pecas} {pecas === 1 ? 'peça' : 'peças'} na sacola</span>
              <b className="num">{moeda(total)}</b>
            </div>
            <button type="button" className="btn btn-sol" onClick={() => ir('pecas', { tipo: 'sacola' })}>Ver sacola</button>
          </div>
        </div>
      )}

      {folha && escola && (
        <>
          <div className="veu" onClick={voltar} aria-hidden />
          {folha.tipo === 'peca' && produtoAberto && (
            <FolhaPeca key={produtoAberto.chave} escola={escola} produto={produtoAberto} fechar={voltar} adicionar={adicionar} />
          )}
          {folha.tipo === 'sacola' && (
            <FolhaSacola escola={escola} itens={itens} agora={agora} fechar={voltar} mudarQuantidade={mudarQuantidade}
              continuar={continuarDaSacola} />
          )}
        </>
      )}

      {aviso && !folha && (
        <div className="toast" aria-hidden>
          <Check size={20} aria-hidden /> {aviso}
        </div>
      )}
    </div>
  )
}

// ---- Início ------------------------------------------------------------------------------

const semAcento = (s: string) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')

function Inicio({ agora, escolher, tituloRef }: { agora: Date | null; escolher: (e: Escola) => void; tituloRef: React.RefObject<HTMLHeadingElement> }) {
  const [busca, setBusca] = useState('')
  const termo = semAcento(busca.trim())
  const lista = ESCOLAS.filter(e => semAcento(`${e.nome} ${e.apelido ?? ''}`).includes(termo))
  return (
    <div className="tela">
      <header className="topo">
        <div className="miolo">
          <div className="marca">
            <span className="marca-selo" aria-hidden><Shirt size={18} /></span>
            Nice Confecções
          </div>
          <h1 className="titulo">Uniforme da escola sem sair de casa</h1>
          <p className="apoio">Escolha a escola, as peças e o tamanho. O pedido vai pronto para o WhatsApp da Nice.</p>
          <div className="vitrine" aria-hidden>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/uniformes/recorte/ciclo-vgode.webp" alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/uniformes/recorte/favo-camiseta.webp" alt="" />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/uniformes/recorte/transf-capuz.webp" alt="" />
          </div>
        </div>
      </header>

      <AvisoPrazo agora={agora} />

      <main className="miolo">
        <section className="secao" aria-labelledby="t-escola">
          <h2 id="t-escola" ref={tituloRef} tabIndex={-1} className="h2">De qual escola é o uniforme?</h2>
          <p className="h2-apoio">Toque no nome da escola.</p>
          <div className="busca-caixa">
            <label htmlFor="busca-escola" className="sr">Buscar escola</label>
            <Search size={20} aria-hidden />
            <input id="busca-escola" type="search" className="busca" placeholder="Digite o nome da escola" value={busca}
              onChange={e => setBusca(e.target.value)} enterKeyHint="search" />
          </div>
          <div className="escolas">
            {lista.map((e, i) => {
              const c = corDaEscola(e)
              const foto = e.fotos?.mc
              return (
                <button key={e.id} type="button" className="esc toque" onClick={() => escolher(e)}
                  style={{ '--e-fundo': c.fundo, '--e-texto': c.texto, '--e-friso': c.friso, '--i': i } as React.CSSProperties}>
                  <span className="esc-foto" aria-hidden>
                    {foto
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={`/uniformes/recorte/${foto}.webp`} alt="" loading="lazy" />
                      : <Desenho chave="mc" cor={e.camiseta[0]} />}
                  </span>
                  <span>
                    <span className="esc-nome">{e.nome}{e.apelido ? ` (“${e.apelido}”)` : ''}</span>
                    <span className="esc-cores">{e.camiseta.length > 2 ? `Camiseta em ${e.camiseta.length} cores` : `Camiseta ${e.camiseta.join(' ou ').toLowerCase()}`}</span>
                  </span>
                  <span className="esc-seta" aria-hidden><ChevronRight size={22} /></span>
                </button>
              )
            })}
          </div>
          {!lista.length && <p className="aviso" style={{ marginTop: 16 }}>Não achamos essa escola. Chame a Nice no WhatsApp que a gente ajuda.</p>}
        </section>

        <section className="secao" aria-labelledby="t-como">
          <h2 id="t-como" className="h2">Como funciona</h2>
          <div className="passos">
            {[
              ['Escolha a escola', 'As peças e as cores já aparecem certinhas.'],
              ['Escolha as peças', 'Veja o preço de cada tamanho.'],
              ['Mande no WhatsApp', 'Você paga só metade agora.'],
            ].map(([t, d], i) => (
              <div key={t} className="passo">
                <span className="passo-n" aria-hidden>{i + 1}</span>
                <div><b>{t}</b><span>{d}</span></div>
              </div>
            ))}
          </div>
        </section>
      </main>
      <footer className="rodape miolo">Nice Confecções · Retirada na Nice · Pix sem taxa · Metade agora, metade na retirada</footer>
    </div>
  )
}

function AvisoPrazo({ agora }: { agora: Date | null }) {
  const dentro = agora ? dentroDoPrazoDasAulas(agora) : true
  const dias = agora ? diasAteLimite(agora) : null
  return (
    <section className="prazo" aria-label="Quando chega e quanto custa">
      <div className="miolo">
        <div className="prazo-item">
          <CalendarClock size={26} aria-hidden />
          <div>
            <span className={`selo ${dentro ? 'selo-sol' : 'selo-branco'}`}>Pedindo até {dataLimiteTexto()}</span>
            <b style={{ marginTop: 6 }}>Preço de hoje e entrega antes da volta às aulas</b>
            {dentro && dias != null && <span className="num">{dias === 0 ? 'Hoje é o último dia!' : dias === 1 ? 'Falta 1 dia' : `Faltam ${dias} dias`}</span>}
          </div>
        </div>
        <div className="prazo-item">
          <CalendarClock size={26} aria-hidden style={{ opacity: 0 }} />
          <div>
            <span className={`selo ${dentro ? 'selo-branco' : 'selo-sol'}`}>Pedindo a partir de 04/01</span>
            <b style={{ marginTop: 6 }}>Preço de 2027 e entrega em até {DIAS_UTEIS_DEPOIS} dias úteis</b>
            <span>Pode chegar depois do começo das aulas.</span>
          </div>
        </div>
      </div>
    </section>
  )
}

// ---- Peças --------------------------------------------------------------------------------

function Catalogo({ escola, itens, agora, abrir, tituloRef }: {
  escola: Escola; itens: ItemCarrinho[]; agora: Date | null; abrir: (chave: string) => void; tituloRef: React.RefObject<HTMLHeadingElement>
}) {
  const grupos = useMemo(() => {
    const m = new Map<string, Produto[]>()
    for (const p of produtosVisiveis()) m.set(p.grupo, [...(m.get(p.grupo) ?? []), p])
    return Array.from(m.entries())
  }, [])
  const idGrupo = (g: string) => `grupo-${semAcento(g).replace(/[^a-z]+/g, '-')}`
  const naSacola = (chave: string) => itens.filter(i => i.chave === chave).reduce((s, i) => s + i.quantidade, 0)
  const dentro = agora ? dentroDoPrazoDasAulas(agora) : true
  let i = 0

  return (
    <>
      <div style={{ paddingTop: 22 }}>
        <h1 ref={tituloRef} tabIndex={-1} className="h2">Uniforme {escola.nome}</h1>
        <p className="h2-apoio">Toque na peça para escolher o tamanho.</p>
        <p className="aviso" style={{ marginTop: 14 }}>
          <CalendarClock size={20} aria-hidden />
          <span>{dentro
            ? <>Pedindo até <b>{dataLimiteTexto()}</b>: preço de hoje e entrega <b>antes da volta às aulas</b>.</>
            : <>Pedidos de agora: preço de 2027 e entrega em até {DIAS_UTEIS_DEPOIS} dias úteis.</>}</span>
        </p>
      </div>
      <nav className="chips" aria-label="Tipos de peça">
        {grupos.map(([g]) => <a key={g} className="chip toque" href={`#${idGrupo(g)}`}>{g}</a>)}
      </nav>
      {grupos.map(([grupo, ps]) => (
        <section key={grupo} id={idGrupo(grupo)} style={{ scrollMarginTop: 80 }} aria-labelledby={`${idGrupo(grupo)}-t`}>
          <h2 id={`${idGrupo(grupo)}-t`} className="h3">{grupo}{EXPLICA_GRUPO[grupo] && <small>{EXPLICA_GRUPO[grupo]}</small>}</h2>
          <div className="pecas">
            {ps.map(p => {
              const qtd = naSacola(p.chave)
              const cor = coresDe(escola, p)[0]
              return (
                <button key={p.chave} type="button" className="peca toque" style={{ '--i': i++ } as React.CSSProperties}
                  onClick={() => abrir(p.chave)} aria-label={`${p.nome}, a partir de ${moeda(menorPreco(escola, p))}${qtd ? `, ${qtd} na sacola` : ''}`}>
                  <span className="ladrilho">
                    <Peca escola={escola} chave={p.chave} cor={cor} />
                  </span>
                  {qtd > 0 && <span className="peca-tem"><Check size={14} aria-hidden /> {qtd} na sacola</span>}
                  {p.semReajuste && <span className="peca-conf">a confirmar *</span>}
                  <span className="peca-info">
                    <span className="peca-nome">{p.nome}</span>
                    <span className="peca-de">a partir de</span>
                    <span className="peca-preco num">{moeda(menorPreco(escola, p))}</span>
                  </span>
                </button>
              )
            })}
          </div>
        </section>
      ))}
      {produtosVisiveis().some(p => p.semReajuste) && (
        <p className="h2-apoio" style={{ marginTop: 26 }}>* Esta peça manteve o preço do ano passado. A Nice confirma se ainda tem.</p>
      )}
    </>
  )
}

function useEsc(fechar: () => void) {
  useEffect(() => {
    const esc = (e: KeyboardEvent) => { if (e.key === 'Escape') fechar() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [fechar])
}

function FolhaPeca({ escola, produto, fechar, adicionar }: {
  escola: Escola; produto: Produto; fechar: () => void; adicionar: (i: ItemCarrinho) => void
}) {
  const tamanhos = tamanhosDe(produto)
  const cores = coresDe(escola, produto)
  const unico = tamanhos.length === 1
  const [tamanho, setTamanho] = useState<string | null>(unico ? tamanhos[0].tamanho : null)
  const [cor, setCor] = useState(cores[0])
  const [qtd, setQtd] = useState(1)
  const [guia, setGuia] = useState(false)
  const [sugestao, setSugestao] = useState<{ idade: number; tamanho: string } | null>(null)
  const [faltaTamanho, setFaltaTamanho] = useState(false)
  const fecharRef = useRef<HTMLButtonElement>(null)
  const temIdade = tamanhos.some(t => t.tamanho === '08')
  const valor = tamanho ? precoDoTamanho(escola, produto, tamanho) : menorPreco(escola, produto)
  let n = 0

  useEffect(() => { fecharRef.current?.focus() }, [])
  useEsc(fechar)

  function escolherIdade(idade: number) {
    const t = tamanhoPelaIdade(idade)
    setTamanho(t); setSugestao({ idade, tamanho: t }); setFaltaTamanho(false)
  }

  function colocar() {
    if (!tamanho) { setFaltaTamanho(true); return }
    adicionar({ chave: produto.chave, nome: produto.nome, tamanho, cor, quantidade: qtd, valor })
  }

  return (
    <div className="folha" role="dialog" aria-modal="true" aria-labelledby="folha-titulo">
      <div className="folha-alca" aria-hidden />
      <div className="folha-cab">
        <h2 id="folha-titulo">{produto.nome}</h2>
        <button ref={fecharRef} type="button" className="fechar toque" onClick={fechar} aria-label="Fechar"><X size={22} aria-hidden /></button>
      </div>
      <div className="folha-corpo">
        <div className="folha-foto">
          <span className="ladrilho"><Peca escola={escola} chave={produto.chave} cor={cor} /></span>
          <div>
            <p className="peca-de" style={{ paddingTop: 0 }}>{tamanho ? `Tamanho ${tamanho}` : 'a partir de'}</p>
            <p className="peca-preco num" style={{ fontSize: 28 }}>{moeda(valor)}</p>
            {produto.semReajuste && <p className="dica" style={{ marginTop: 4 }}>* A Nice confirma se ainda tem esta peça.</p>}
          </div>
        </div>

        {!unico && (
          <fieldset className="bloco">
            <legend className="bloco-titulo"><span className="bloco-n" aria-hidden>{++n}</span> Tamanho</legend>
            <div className="tams">
              {tamanhos.map(t => (
                <label key={t.tamanho} className="opcao">
                  <input type="radio" name="tamanho" value={t.tamanho} checked={tamanho === t.tamanho}
                    onChange={() => { setTamanho(t.tamanho); setFaltaTamanho(false); setSugestao(null) }} />
                  <span className="tam">
                    <b>{t.tamanho}</b>
                    <span className="num">{moeda(precoDoTamanho(escola, produto, t.tamanho)).replace('R$', '').trim()}</span>
                  </span>
                </label>
              ))}
            </div>
            {faltaTamanho && <p className="campo"><span className="erro"><AlertCircle size={18} aria-hidden /> Escolha o tamanho primeiro.</span></p>}
            {temIdade && (
              <>
                <button type="button" className="ajuda" aria-expanded={guia} onClick={() => setGuia(g => !g)}>
                  Não sei o tamanho
                </button>
                {guia && (
                  <div className="idades">
                    <p>Quantos anos a criança tem?</p>
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14].map(idade => (
                      <button key={idade} type="button" className="idade toque" onClick={() => escolherIdade(idade)}
                        aria-pressed={sugestao?.idade === idade}>{idade}</button>
                    ))}
                    {sugestao && (
                      <p role="status">
                        Pela idade, o tamanho é o <b>{sugestao.tamanho}</b> ({IDADE_DO_TAMANHO[sugestao.tamanho]}). Se a criança é grandinha, escolha um acima.
                      </p>
                    )}
                  </div>
                )}
              </>
            )}
          </fieldset>
        )}

        {cores.length > 1 && (
          <fieldset className="bloco">
            <legend className="bloco-titulo"><span className="bloco-n" aria-hidden>{++n}</span> Cor</legend>
            <div className="cores">
              {cores.map(c => (
                <label key={c} className="opcao">
                  <input type="radio" name="cor" value={c} checked={cor === c} onChange={() => setCor(c)} />
                  <span className="corzinha"><i style={{ background: amostra(c) }} aria-hidden />{c}</span>
                </label>
              ))}
            </div>
          </fieldset>
        )}
        {cores.length === 1 && cores[0] && (
          <p className="dica" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <i style={{ width: 20, height: 20, borderRadius: 99, background: amostra(cores[0]), boxShadow: 'inset 0 0 0 1px var(--borda-forte)' }} aria-hidden />
            Cor: {cores[0]}
          </p>
        )}

        <div className="bloco">
          <p className="bloco-titulo" id="t-qtd"><span className="bloco-n" aria-hidden>{++n}</span> Quantas?</p>
          <div className="qtd" role="group" aria-labelledby="t-qtd">
            <button type="button" onClick={() => setQtd(q => Math.max(1, q - 1))} aria-label="Tirar uma"><Minus size={22} aria-hidden /></button>
            <output className="num" aria-live="polite">{qtd}</output>
            <button type="button" onClick={() => setQtd(q => Math.min(20, q + 1))} aria-label="Pôr mais uma"><Plus size={22} aria-hidden /></button>
          </div>
        </div>
      </div>
      <div className="folha-pe">
        <button type="button" className="btn btn-tinta largo" onClick={colocar}>
          <ShoppingBag size={20} aria-hidden />
          {tamanho ? <>Colocar na sacola · <span className="num">{moeda(valor * qtd)}</span></> : 'Escolha o tamanho'}
        </button>
      </div>
    </div>
  )
}

function FolhaSacola({ escola, itens, agora, fechar, mudarQuantidade, continuar }: {
  escola: Escola; itens: ItemCarrinho[]; agora: Date | null; fechar: () => void; mudarQuantidade: (i: number, d: number) => void; continuar: () => void
}) {
  const total = totalDe(itens)
  const fecharRef = useRef<HTMLButtonElement>(null)
  useEffect(() => { fecharRef.current?.focus() }, [])
  useEsc(fechar)
  return (
    <div className="folha" role="dialog" aria-modal="true" aria-labelledby="sacola-titulo">
      <div className="folha-alca" aria-hidden />
      <div className="folha-cab">
        <h2 id="sacola-titulo">Sua sacola</h2>
        <button ref={fecharRef} type="button" className="fechar toque" onClick={fechar} aria-label="Fechar"><X size={22} aria-hidden /></button>
      </div>
      <div className="folha-corpo">
        {!itens.length && <p className="h2-apoio">Sua sacola está vazia. Escolha pelo menos uma peça.</p>}
        <ListaItens escola={escola} itens={itens} mudarQuantidade={mudarQuantidade} />
        {itens.length > 0 && (
          <>
            <div className="resumo">
              <div className="total"><span>Total</span><span className="num">{moeda(total)}</span></div>
              <div><span>Metade agora</span><b className="num">{moeda(sinalDe(total))}</b></div>
            </div>
            {agora && <p className="aviso" style={{ marginTop: 14 }}><CalendarClock size={20} aria-hidden /><span>Entrega {textoPrazo(agora)}.</span></p>}
          </>
        )}
      </div>
      <div className="folha-pe" style={{ display: 'grid', gap: 8 }}>
        <button type="button" className="btn btn-tinta largo" onClick={continuar} disabled={!itens.length}>Continuar</button>
        <button type="button" className="btn btn-texto largo" onClick={fechar}>Escolher mais peças</button>
      </div>
    </div>
  )
}

function ListaItens({ escola, itens, mudarQuantidade }: { escola: Escola; itens: ItemCarrinho[]; mudarQuantidade?: (i: number, d: number) => void }) {
  return (
    <ul className="itens">
      {itens.map((x, i) => (
        <li key={`${x.chave}-${x.tamanho}-${x.cor}`} className="item">
          <span className="ladrilho"><Peca escola={escola} chave={x.chave} cor={x.cor} /></span>
          <div>
            <p className="item-nome">{mudarQuantidade ? x.nome : `${x.quantidade}× ${x.nome}`}</p>
            <p className="item-det">{x.cor ? `${x.cor} · ` : ''}tamanho {x.tamanho}</p>
          </div>
          <span className="item-preco num">{moeda(x.valor * x.quantidade)}</span>
          {mudarQuantidade && (
            <div className="item-acoes">
              <div className="qtd" role="group" aria-label={`Quantidade de ${x.nome}`}>
                <button type="button" onClick={() => mudarQuantidade(i, -1)} aria-label={`Tirar uma ${x.nome}`}><Minus size={20} aria-hidden /></button>
                <output className="num">{x.quantidade}</output>
                <button type="button" onClick={() => mudarQuantidade(i, 1)} aria-label={`Pôr mais uma ${x.nome}`}><Plus size={20} aria-hidden /></button>
              </div>
              <button type="button" className="tirar" onClick={() => mudarQuantidade(i, -x.quantidade)}>Tirar</button>
            </div>
          )}
        </li>
      ))}
    </ul>
  )
}

// ---- Dados ----------------------------------------------------------------------------------

type Erros = Partial<Record<'responsavel' | 'telefone' | 'aluno', string>>

function validar(c: DadosCliente): Erros {
  const e: Erros = {}
  if (!c.responsavel.trim()) e.responsavel = 'Escreva o seu nome.'
  const dig = c.telefone.replace(/\D/g, '')
  if (!dig) e.telefone = 'Escreva o seu WhatsApp, para a Nice falar com você.'
  else if (dig.length < 10) e.telefone = 'Esse número parece incompleto. Confira o DDD.'
  if (!c.aluno.trim()) e.aluno = 'Escreva o nome do aluno.'
  return e
}

function Dados({ cliente, setCliente, vazio, continuar, voltarPecas, tituloRef }: {
  cliente: DadosCliente; setCliente: React.Dispatch<React.SetStateAction<DadosCliente>>; vazio: boolean
  continuar: () => void; voltarPecas: () => void; tituloRef: React.RefObject<HTMLHeadingElement>
}) {
  const [tentou, setTentou] = useState(false)
  const erros = tentou ? validar(cliente) : {}
  const qtdErros = Object.keys(erros).length

  function enviar(ev: React.FormEvent) {
    ev.preventDefault()
    setTentou(true)
    const e = validar(cliente)
    const primeiro = (['responsavel', 'telefone', 'aluno'] as const).find(k => e[k])
    if (primeiro) { document.getElementById(primeiro)?.focus(); return }
    continuar()
  }

  const mudar = <K extends keyof DadosCliente>(k: K, v: DadosCliente[K]) => setCliente(c => ({ ...c, [k]: v }))

  if (vazio) {
    return (
      <div className="cartao" style={{ marginTop: 22 }}>
        <h1 ref={tituloRef} tabIndex={-1} className="h2">Sua sacola está vazia</h1>
        <p className="h2-apoio">Escolha pelo menos uma peça.</p>
        <button type="button" className="btn btn-tinta largo" style={{ marginTop: 18 }} onClick={voltarPecas}>Escolher as peças</button>
      </div>
    )
  }

  return (
    <form onSubmit={enviar} noValidate className="cartao" style={{ marginTop: 22 }}>
      <h1 ref={tituloRef} tabIndex={-1} className="h2">Para quem é o uniforme?</h1>
      <p className="h2-apoio">Usamos só para avisar quando ficar pronto.</p>
      {qtdErros > 0 && (
        <p className="alerta" role="alert"><AlertCircle size={22} aria-hidden /> Falta preencher {qtdErros === 1 ? '1 coisa' : `${qtdErros} coisas`}. Está marcado em vermelho.</p>
      )}
      <div className="campos">
        <Campo id="responsavel" rotulo="Seu nome" valor={cliente.responsavel} erro={erros.responsavel} mudar={v => mudar('responsavel', v)}
          autoComplete="name" autoCapitalize="words" />
        <Campo id="telefone" rotulo="Seu WhatsApp" valor={cliente.telefone} erro={erros.telefone} mudar={v => mudar('telefone', mascaraTelefone(v))}
          tipo="tel" autoComplete="tel-national" exemplo="Com DDD. Exemplo: (12) 99999-9999" maxLength={15} />
        <Campo id="aluno" rotulo="Nome do aluno" valor={cliente.aluno} erro={erros.aluno} mudar={v => mudar('aluno', v)} autoCapitalize="words" autoComplete="off" />
        <Campo id="turma" rotulo="Série ou turma" opcional valor={cliente.turma} mudar={v => mudar('turma', v)} exemplo="Exemplo: 3º ano B" autoComplete="off" />
        <div className="campo">
          <label htmlFor="observacoes">Quer deixar um recado? <small>(não precisa)</small></label>
          <textarea id="observacoes" rows={2} value={cliente.observacoes} onChange={e => mudar('observacoes', e.target.value)}
            placeholder="Exemplo: separar em sacolas com o nome de cada filho" />
        </div>
      </div>
      <button type="submit" className="btn btn-tinta largo" style={{ marginTop: 22 }}>Continuar para o pagamento</button>
    </form>
  )
}

function Campo({ id, rotulo, valor, mudar, erro, tipo = 'text', exemplo, opcional, autoComplete, autoCapitalize, maxLength }: {
  id: string; rotulo: string; valor: string; mudar: (v: string) => void; erro?: string; tipo?: string; exemplo?: string; opcional?: boolean
  autoComplete?: string; autoCapitalize?: string; maxLength?: number
}) {
  const descr = [exemplo && `${id}-ex`, erro && `${id}-erro`].filter(Boolean).join(' ') || undefined
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo} {opcional && <small>(se souber)</small>}</label>
      <input id={id} type={tipo} value={valor} onChange={e => mudar(e.target.value)} aria-invalid={erro ? true : undefined}
        aria-describedby={descr} autoComplete={autoComplete} autoCapitalize={autoCapitalize} maxLength={maxLength} enterKeyHint="next"
        inputMode={tipo === 'tel' ? 'tel' : undefined} />
      {exemplo && <p id={`${id}-ex`} className="exemplo">{exemplo}</p>}
      {erro && <p id={`${id}-erro`} className="erro"><AlertCircle size={18} aria-hidden /> {erro}</p>}
    </div>
  )
}

// ---- Pagamento --------------------------------------------------------------------------------

const FORMAS: { forma: FormaSinal; nome: string; nota: string }[] = [
  { forma: 'Pix', nome: 'Pix', nota: 'Sem taxa · menor valor' },
  { forma: 'Cartão de débito', nome: 'Cartão de débito', nota: 'Tem a taxa do cartão' },
  { forma: 'Cartão de crédito', nome: 'Cartão de crédito', nota: `Tem a taxa do cartão · até ${MAX_PARCELAS} vezes` },
]

function Pagamento({ escola, itens, cliente, setCliente, agora, mensagem, enviar, tituloRef }: {
  escola: Escola; itens: ItemCarrinho[]; cliente: DadosCliente; setCliente: React.Dispatch<React.SetStateAction<DadosCliente>>
  agora: Date | null; mensagem: string; enviar: () => void; tituloRef: React.RefObject<HTMLHeadingElement>
}) {
  const total = totalDe(itens)
  const metade = sinalDe(total)
  const resto = Math.round((total - metade) * 100) / 100
  const noCartao = valorNaForma(metade, cliente.formaSinal, cliente.parcelas)
  const taxa = Math.round((noCartao - metade) * 100) / 100
  const pecas = itens.reduce((s, i) => s + i.quantidade, 0)

  return (
    <div style={{ display: 'grid', gap: 16, marginTop: 22 }}>
      <section className="cartao">
        <h1 ref={tituloRef} tabIndex={-1} className="h2">Para confirmar, você paga metade agora</h1>
        <p className="h2-apoio">{pecas} {pecas === 1 ? 'peça' : 'peças'} · total <b className="num">{moeda(total)}</b></p>
        <div className="metades">
          <div className="metade agora"><span>Agora</span><b className="num">{moeda(noCartao)}</b></div>
          <div className="metade"><span>Quando buscar</span><b className="num">{moeda(resto)}</b></div>
        </div>

        <fieldset className="formas" style={{ marginTop: 22 }}>
          <legend className="bloco-titulo">Como quer pagar a metade?</legend>
          {FORMAS.map(f => (
            <label key={f.forma} className="opcao">
              <input type="radio" name="forma" value={f.forma} checked={cliente.formaSinal === f.forma}
                onChange={() => setCliente(c => ({ ...c, formaSinal: f.forma, parcelas: 1 }))} />
              <span className="pag">
                <span className="pag-radio" aria-hidden />
                <span className="pag-nome"><b>{f.nome}</b><span>{f.nota}</span></span>
                <span className="pag-valor num">{moeda(valorNaForma(metade, f.forma, 1))}</span>
              </span>
            </label>
          ))}
        </fieldset>

        {cliente.formaSinal === 'Cartão de crédito' && (
          <fieldset className="bloco">
            <legend className="bloco-titulo">Pode dividir em até {MAX_PARCELAS} vezes</legend>
            <div className="vezes">
              {Array.from({ length: MAX_PARCELAS }, (_, i) => i + 1).map(n => {
                const v = valorNaForma(metade, 'Cartão de crédito', n)
                return (
                  <label key={n} className="opcao">
                    <input type="radio" name="parcelas" checked={cliente.parcelas === n} onChange={() => setCliente(c => ({ ...c, parcelas: n }))} />
                    <span className="tam">
                      <b className="num">{n === 1 ? `1 vez de ${moeda(v)}` : `${n}x de ${moeda(Math.ceil((v / n) * 100) / 100)}`}</b>
                      {n > 1 && <span className="num">total {moeda(v)}</span>}
                    </span>
                  </label>
                )
              })}
            </div>
          </fieldset>
        )}

        {cliente.formaSinal !== 'Pix' && (
          <p className="dica">O cartão cobra uma taxa da Nice. Por isso, no cartão a metade fica <b className="num">{moeda(noCartao)}</b> (<span className="num">{moeda(taxa)}</span> a mais). No Pix não tem taxa. A Nice manda o link do cartão pelo WhatsApp.</p>
        )}
        {cliente.formaSinal === 'Pix' && <ChavePix />}
      </section>

      <section className="cartao">
        <h2 className="h3" style={{ marginTop: 0 }}>Seu pedido</h2>
        <ListaItens escola={escola} itens={itens} />
        {agora && <p className="aviso" style={{ marginTop: 14 }}><CalendarClock size={20} aria-hidden /><span>Entrega {textoPrazo(agora)}.</span></p>}
      </section>

      <section className="cartao">
        <h2 className="h3" style={{ marginTop: 0 }}>Falta só um toque</h2>
        <ol className="whats-passos">
          <li><span className="passo-n" aria-hidden>1</span> O WhatsApp vai abrir com o pedido escrito.</li>
          <li><span className="passo-n" aria-hidden>2</span><span>Aperte a setinha verde <span className="whats-seta" aria-hidden><Send size={16} /></span> para enviar.</span></li>
          <li><span className="passo-n" aria-hidden>3</span> Depois, volte aqui.</li>
        </ol>
        <a className="btn btn-zap" href={mensagem ? linkWhatsApp(mensagem, escola) : '#'} target="_blank" rel="noopener noreferrer" onClick={enviar}>
          <Send size={22} aria-hidden /> Mandar pedido no WhatsApp <span className="sr">(abre o WhatsApp)</span>
        </a>
      </section>
    </div>
  )
}

function ChavePix() {
  const [copiou, setCopiou] = useState(false)
  async function copiar() {
    try { await navigator.clipboard.writeText(CHAVE_PIX); setCopiou(true) } catch { /* a chave fica visível para copiar à mão */ }
  }
  return (
    <div className="pix">
      <div>
        <span className="dica" style={{ margin: 0, display: 'block' }}>Chave Pix da Nice (e-mail)</span>
        <b style={{ overflowWrap: 'anywhere' }}>{CHAVE_PIX}</b>
        <span className="dica" style={{ margin: 0, display: 'block' }}>Em nome de {TITULAR_PIX}</span>
      </div>
      <button type="button" className="btn btn-claro" style={{ minHeight: 48 }} onClick={copiar}>
        {copiou ? <><Check size={18} aria-hidden /> Copiada</> : <><Copy size={18} aria-hidden /> Copiar chave</>}
      </button>
      <p className="dica" style={{ width: '100%', margin: 0 }}>Pague e mande o comprovante na mesma conversa do WhatsApp.</p>
    </div>
  )
}

// ---- Pronto -------------------------------------------------------------------------------------

function Pronto({ numero, total, cliente, agora, mensagem, escola, enviado, outroPedido, tituloRef }: {
  numero: string | null; total: number; cliente: DadosCliente; agora: Date | null; mensagem: string; escola: Escola; enviado: boolean
  outroPedido: () => void; tituloRef: React.RefObject<HTMLHeadingElement>
}) {
  const [resposta, setResposta] = useState<'sim' | 'nao' | null>(enviado ? null : 'nao')
  const [copiou, setCopiou] = useState(false)
  const metade = valorNaForma(sinalDe(total), cliente.formaSinal, cliente.parcelas)
  async function copiar() {
    try { await navigator.clipboard.writeText(mensagem); setCopiou(true) } catch { /* sem permissão */ }
  }
  return (
    <div style={{ display: 'grid', gap: 16, marginTop: 22 }}>
      {resposta !== 'sim' ? (
        <section className="cartao centro">
          <h1 ref={tituloRef} tabIndex={-1} className="h2">Você apertou a setinha verde no WhatsApp?</h1>
          <p className="h2-apoio">O pedido só chega na Nice depois que você envia a mensagem.</p>
          <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
            <button type="button" className="btn btn-tinta largo" onClick={() => setResposta('sim')}><Check size={20} aria-hidden /> Sim, enviei</button>
            <button type="button" className="btn btn-claro largo" onClick={() => setResposta('nao')}>Não deu certo</button>
          </div>
          {resposta === 'nao' && (
            <div style={{ display: 'grid', gap: 10, marginTop: 18 }}>
              <a className="btn btn-zap" href={mensagem ? linkWhatsApp(mensagem, escola) : '#'} target="_blank" rel="noopener noreferrer">
                <Send size={22} aria-hidden /> Abrir o WhatsApp de novo
              </a>
              <button type="button" className="btn btn-texto largo" onClick={copiar}>
                {copiou ? 'Pedido copiado ✓ Cole na conversa da Nice' : <><Copy size={18} aria-hidden /> Copiar o pedido</>}
              </button>
            </div>
          )}
        </section>
      ) : (
        <section className="cartao centro">
          <div className="feito" aria-hidden>
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
          </div>
          <h1 ref={tituloRef} tabIndex={-1} className="h2">Pronto! Pedido <span style={{ whiteSpace: 'nowrap' }}>{numero}</span> enviado</h1>
          <p className="h2-apoio">A Nice responde no WhatsApp. Dica: tire um print desta tela.</p>
          <div className="resumo" style={{ textAlign: 'left', marginTop: 18 }}>
            <div><span>Escola</span><b>{escola.nome}</b></div>
            <div><span>Total</span><b className="num">{moeda(total)}</b></div>
            <div><span>Pagar agora ({cliente.formaSinal === 'Pix' ? 'Pix' : 'cartão'})</span><b className="num">{moeda(metade)}</b></div>
            {agora && <div><span>Entrega</span><b>{textoPrazo(agora)}</b></div>}
          </div>
          {cliente.formaSinal === 'Pix' && <ChavePix />}
        </section>
      )}
      <button type="button" className="btn btn-claro largo" onClick={outroPedido}>Fazer pedido para outro filho</button>
    </div>
  )
}
