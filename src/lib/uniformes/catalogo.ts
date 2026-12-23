// Catálogo do site público de pedidos de uniformes escolares (/uniformes).
//
// Fonte: tabela enviada pelo Pedro em 21/12/2026 ("NICE CONFECÇÕES — Uniformes
// escolares 2027"). É uma tabela SEPARADA da `tabela_precos` do sistema de propósito:
// o site ainda não grava nada no banco — o pedido sai como mensagem de WhatsApp,
// e o Pedro lança no sistema à mão. Quando o site passar a gravar pedido, este
// arquivo vira semente de uma tabela própria, como `precosEscolar.ts`.
//
// Regras da tabela:
// - Só o Centro Educacional Transformar tem preço especial, e só em camiseta
//   manga curta, regata e manga longa (`valoresEspecial`). Todo o resto é igual
//   para todas as escolas.
// - Itens com * na tabela (`semReajuste`) mantêm o preço anterior; a Nice ainda
//   vai confirmar se continuam à venda.
// - Os valores daqui valem como a tabela ATUAL (Pedro, 23/12/2026: "a de 27 é a de 26",
//   ainda não reajustada) para pedidos até 03/01/2027 (DATA_LIMITE). A partir de 04/01 entra
//   o reajuste de 2027, que a Nice ainda vai mandar e que substitui estes valores.
// - Balé e futebol existem na tabela, mas a Nice não disse quais escolas usam:
//   ficam fora do site até isso vir (`oculto`).

export const FAIXAS = ['0/01/02', '04/06', '08/10', '12/14', 'P/M/G', 'GG'] as const

/** Tamanho que o cliente escolhe → índice da faixa de preço. */
export const TAMANHOS: { tamanho: string; faixa: number }[] = [
  { tamanho: '01', faixa: 0 }, { tamanho: '02', faixa: 0 },
  { tamanho: '04', faixa: 1 }, { tamanho: '06', faixa: 1 },
  { tamanho: '08', faixa: 2 }, { tamanho: '10', faixa: 2 },
  { tamanho: '12', faixa: 3 }, { tamanho: '14', faixa: 3 },
  { tamanho: 'P', faixa: 4 }, { tamanho: 'M', faixa: 4 }, { tamanho: 'G', faixa: 4 },
  { tamanho: 'GG', faixa: 5 },
]

export type Produto = {
  chave: string
  grupo: string
  nome: string
  /** Vem na cor da camiseta da escola (camisetas e vestidos). As outras peças vêm na cor das calças/bermudas. */
  corDaCamiseta?: boolean
  /** Preço por faixa (FAIXAS). */
  valores?: number[]
  /** Preço por faixa só do Centro Educacional Transformar. */
  valoresEspecial?: number[]
  /** Preço único, tamanho único (balé, futebol). */
  valorUnico?: number
  /** Preço único, tamanhos P/M/G (body infantil). */
  valorBody?: number
  semReajuste?: boolean
  oculto?: boolean
}

const CAMISETA_GERAL = [33.3, 37.4, 40.8, 43.0, 45.0, 47.0]
const CAMISETA_TRANSFORMAR = [40.4, 43.7, 46.3, 47.9, 52.3, 55.8]

export const PRODUTOS: Produto[] = [
  { chave: 'mc', grupo: 'Camisetas', nome: 'Camiseta manga curta', corDaCamiseta: true, valores: CAMISETA_GERAL, valoresEspecial: CAMISETA_TRANSFORMAR },
  { chave: 'regata', grupo: 'Camisetas', nome: 'Regata', corDaCamiseta: true, valores: CAMISETA_GERAL, valoresEspecial: CAMISETA_TRANSFORMAR },
  { chave: 'ml', grupo: 'Camisetas', nome: 'Camiseta manga longa', corDaCamiseta: true, valores: [36.0, 41.0, 45.0, 47.0, 49.5, 51.0], valoresEspecial: [43.0, 47.7, 53.7, 56.7, 64.4, 67.3] },
  { chave: 'amarrada', grupo: 'Camisetas', nome: 'Camiseta amarrada', corDaCamiseta: true, semReajuste: true, valores: [35.0, 37.5, 41.2, 45.2, 49.5, 49.5] },
  { chave: 'algodao', grupo: 'Camisetas', nome: 'Camiseta algodão', corDaCamiseta: true, semReajuste: true, valores: [34.6, 41.0, 45.0, 47.0, 49.0, 52.0] },
  { chave: 'vgode', grupo: 'Vestidos', nome: 'Vestido godê', corDaCamiseta: true, valores: [58.0, 65.0, 74.6, 81.5, 86.6, 94.3] },
  { chave: 'vpolo', grupo: 'Vestidos', nome: 'Vestido polo', corDaCamiseta: true, semReajuste: true, valores: [74.0, 72.5, 82.0, 93.0, 102.0, 112.0] },
  { chave: 'hconj', grupo: 'Helanca', nome: 'Conjunto helanca', valores: [119.0, 134.5, 157.0, 183.0, 218.0, 246.0] },
  { chave: 'hblusa', grupo: 'Helanca', nome: 'Blusa helanca', valores: [72.0, 77.0, 92.0, 105.0, 120.0, 138.0] },
  { chave: 'hcapuz', grupo: 'Helanca', nome: 'Blusa c/ capuz helanca', valores: [78.0, 89.0, 101.0, 115.0, 130.0, 142.0] },
  { chave: 'hcalca', grupo: 'Helanca', nome: 'Calça helanca', valores: [47.0, 57.5, 65.0, 78.0, 98.0, 108.0] },
  { chave: 'bailarina', grupo: 'Helanca', nome: 'Calça bailarina / legging', valores: [47.0, 57.5, 65.0, 78.0, 98.0, 108.0] },
  { chave: 'corsario', grupo: 'Helanca', nome: 'Corsário', semReajuste: true, valores: [37.0, 40.5, 45.5, 50.2, 58.0, 62.0] },
  { chave: 'mconj', grupo: 'Moletom e shorts-saia', nome: 'Conjunto moletom', valores: [140.0, 168.0, 185.0, 197.0, 235.0, 267.0] },
  { chave: 'mblusa', grupo: 'Moletom e shorts-saia', nome: 'Blusa moletom', valores: [79.0, 97.0, 106.0, 113.0, 133.0, 154.0] },
  { chave: 'mcapuz', grupo: 'Moletom e shorts-saia', nome: 'Blusa c/ capuz moletom', valores: [89.0, 99.0, 110.0, 115.0, 128.0, 140.0] },
  { chave: 'mcalca', grupo: 'Moletom e shorts-saia', nome: 'Calça moletom', valores: [61.0, 71.0, 79.0, 84.0, 102.0, 113.0] },
  { chave: 'ssinteira', grupo: 'Moletom e shorts-saia', nome: 'Shorts-saia inteira', valores: [43.0, 47.0, 55.0, 60.0, 65.0, 73.0] },
  { chave: 'ssmeia', grupo: 'Moletom e shorts-saia', nome: 'Shorts-saia meia', valores: [39.0, 46.0, 51.0, 55.0, 60.0, 70.0] },
  { chave: 'tconj', grupo: 'Tactel', nome: 'Conjunto tactel', valores: [135.0, 153.0, 167.0, 184.0, 228.0, 266.0] },
  { chave: 'tblusa', grupo: 'Tactel', nome: 'Blusa tactel', valores: [76.0, 93.0, 100.0, 109.0, 139.0, 161.0] },
  { chave: 'tcapuz', grupo: 'Tactel', nome: 'Blusa c/ capuz tactel', valores: [90.0, 98.0, 105.0, 114.0, 125.0, 166.0] },
  { chave: 'tcalcaf', grupo: 'Tactel', nome: 'Calça tactel c/ forro', valores: [59.0, 60.0, 67.0, 75.0, 89.0, 105.0] },
  { chave: 'tcalcas', grupo: 'Tactel', nome: 'Calça tactel s/ forro', valores: [47.0, 57.5, 65.0, 78.0, 98.0, 108.0] },
  { chave: 'bermuda', grupo: 'Tactel', nome: 'Bermuda helanca / tactel', valores: [33.9, 45.0, 49.0, 52.0, 59.0, 68.0] },
  { chave: 'balesaia', grupo: 'Balé e futebol', nome: 'Saia de balé', valorUnico: 42.0, oculto: true },
  { chave: 'collant', grupo: 'Balé e futebol', nome: 'Collant de balé', valorUnico: 42.0, oculto: true },
  { chave: 'futcam', grupo: 'Balé e futebol', nome: 'Camiseta de futebol', valorUnico: 45.0, oculto: true },
  { chave: 'futberm', grupo: 'Balé e futebol', nome: 'Bermuda de futebol', valorUnico: 35.0, oculto: true },
  { chave: 'bodymc', grupo: 'Body infantil', nome: 'Body manga curta', valorBody: 40.0 },
  { chave: 'bodyml', grupo: 'Body infantil', nome: 'Body manga longa', valorBody: 50.0 },
]

export type Escola = {
  id: string
  nome: string
  /** Cores da camiseta. Mais de uma = o cliente escolhe. */
  camiseta: string[]
  /** Cor das calças, bermudas, shorts-saia e blusas. null = a Nice ainda não informou. */
  inferior: string | null
  /** Como os pais chamam a escola, mostrado ao lado do nome. */
  apelido?: string
  /** Foto de capa da escola (ex.: criança com o uniforme), em /public/uniformes, sem extensão. Sem capa = desenho nas cores. */
  capa?: string
  /** Usa a tabela especial de camisetas. */
  especial?: boolean
  /** Camiseta de algodão só existe nesta cor. */
  algodao?: string
  /**
   * Qual WhatsApp recebe os pedidos desta escola. Regra do Pedro (23/12/2026): Walter
   * Fortunato, Waldemar Ramos, Jardim Encantado / Nascimento & Goes e Olga Franco vão para
   * a confecção (Vista Verde); todas as outras, sem valor aqui, vão para o da mãe.
   */
  whatsapp?: 'confeccao' | 'mae'
  /** Foto por chave de produto (arquivo em /public/uniformes, sem extensão). */
  fotos?: Record<string, string>
}

export const ESCOLAS: Escola[] = [
  {
    id: 'ciclo', nome: 'Colégio Ciclo',
    camiseta: ['Branca', 'Amarela', 'Laranja', 'Rosa', 'Verde', 'Azul', 'Roxa'], inferior: 'Azul-marinho', algodao: 'Branca',
    fotos: {
      mc: 'ciclo-mc', regata: 'ciclo-regata', ml: 'ciclo-ml', amarrada: 'ciclo-amarrada', vpolo: 'ciclo-vpolo', vgode: 'ciclo-vgode',
      bermuda: 'ciclo-bermuda', tcalcaf: 'ciclo-calca', tcalcas: 'ciclo-calca', hcalca: 'ciclo-calca', mcalca: 'ciclo-calca',
      bailarina: 'ciclo-bailarina', corsario: 'ciclo-corsario', ssinteira: 'ciclo-saiashorts', ssmeia: 'ciclo-saiashorts',
      hconj: 'ciclo-conjmasc', mconj: 'ciclo-conjmasc', tconj: 'ciclo-conjmasc',
    },
  },
  {
    id: 'favo', nome: 'Escola Favo de Mel', camiseta: ['Amarela'], inferior: 'Azul-marinho com friso amarelo',
    fotos: { mc: 'favo-camiseta', bermuda: 'favo-bermuda', ssmeia: 'favo-shortssaia', ssinteira: 'favo-shortssaia' },
  },
  { id: 'sebastiana', nome: 'EMEFI Professor Sebastiana Cobra', camiseta: ['Branca'], inferior: 'Azul-marinho com friso laranja' },
  { id: 'marilda', nome: 'Escola Estadual Marilda Ferreira Barros Brito Pereira', camiseta: ['Preta', 'Branca'], inferior: 'Azul-marinho' },
  { id: 'waldemar', nome: 'EMEFI Professor Waldemar Ramos', camiseta: ['Branca com friso laranja'], inferior: 'Azul-marinho com friso laranja', whatsapp: 'confeccao' },
  { id: 'walter', nome: 'Escola Walter Fortunato', camiseta: ['Branca'], inferior: 'Azul-royal', whatsapp: 'confeccao' },
  { id: 'cantinho', nome: 'Cantinho da Criança', camiseta: ['Branca'], inferior: 'Azul-royal com faixa branca' },
  { id: 'jardim', nome: 'Jardim Encantado / Nascimento & Goes', camiseta: ['Laranja'], inferior: 'Azul-marinho com friso laranja', whatsapp: 'confeccao' },
  // Não está no relatório de 2027: o Pedro mandou em 23/12/2026 como escola da confecção.
  // "Vermelhinho" por causa do short vermelho. Camiseta branca com o logo (fotos de 23/12). Tabela geral.
  { id: 'olga', nome: 'NEI Profa. Olga Franco Custódio', apelido: 'vermelhinho', camiseta: ['Branca'], inferior: 'Vermelho com friso branco', whatsapp: 'confeccao' },
  {
    id: 'transformar', nome: 'Centro Educacional Transformar', camiseta: ['Amarela com friso azul'], inferior: 'Azul-royal com friso amarelo', especial: true,
    fotos: { mc: 'transf-camiseta', hcapuz: 'transf-capuz', tcapuz: 'transf-capuz', mcapuz: 'transf-capuz', vgode: 'transf-vgode' },
  },
  { id: 'veris', nome: 'EE Profa. Maria Aparecida Veríssimo Madureira Ramos', camiseta: ['Azul-marinho', 'Preta'], inferior: null },
]

/**
 * Cor do cartão de cada escola no site (fundo + texto por cima + friso), tirada do tecido
 * do uniforme. Camiseta branca nunca é o fundo (sumiria na página): usa-se a cor de baixo.
 * Contraste do texto conferido pela fórmula WCAG (todos ≥ 4,5:1). Cor de TECIDO, não de tema.
 */
export const COR_ESCOLA: Record<string, { fundo: string; texto: string; friso: string }> = {
  ciclo: { fundo: '#f5d00f', texto: '#14203f', friso: '#1f5fd1' },
  favo: { fundo: '#1c2752', texto: '#ffffff', friso: '#f5d00f' },
  transformar: { fundo: '#1b47c4', texto: '#ffffff', friso: '#f5d00f' },
  sebastiana: { fundo: '#1c2752', texto: '#ffffff', friso: '#f28a1a' },
  waldemar: { fundo: '#1c2752', texto: '#ffffff', friso: '#f28a1a' },
  marilda: { fundo: '#1b1b1b', texto: '#ffffff', friso: '#ffffff' },
  walter: { fundo: '#1f4fd8', texto: '#ffffff', friso: '#ffffff' },
  cantinho: { fundo: '#1f4fd8', texto: '#ffffff', friso: '#ffffff' },
  jardim: { fundo: '#f28a1a', texto: '#14203f', friso: '#1c2752' },
  olga: { fundo: '#c62828', texto: '#ffffff', friso: '#ffffff' },
  veris: { fundo: '#1c2752', texto: '#ffffff', friso: '#1b1b1b' },
}
export const corDaEscola = (e: Escola) => COR_ESCOLA[e.id] ?? { fundo: '#14203f', texto: '#ffffff', friso: '#ffd60a' }

/** Idade aproximada de cada tamanho, para quem não sabe o tamanho da criança. */
export const IDADE_DO_TAMANHO: Record<string, string> = {
  '01': '1 ano', '02': '2 anos', '04': '3 e 4 anos', '06': '5 e 6 anos', '08': '7 e 8 anos', '10': '9 e 10 anos',
  '12': '11 e 12 anos', '14': '13 e 14 anos', P: 'adolescente', M: 'adulto', G: 'adulto', GG: 'adulto',
}
/** Idade → tamanho sugerido (o guia "Não sei o tamanho"). */
export function tamanhoPelaIdade(idade: number): string {
  if (idade <= 1) return '01'
  if (idade === 2) return '02'
  if (idade <= 4) return '04'
  if (idade <= 6) return '06'
  if (idade <= 8) return '08'
  if (idade <= 10) return '10'
  if (idade <= 12) return '12'
  if (idade <= 14) return '14'
  return 'P'
}

/** Cor de amostra (bolinha) por nome de cor. É cor do TECIDO, não do tema: fica igual no claro e no escuro. */
const AMOSTRA: Record<string, string> = {
  Branca: '#ffffff', Amarela: '#f5d00f', Laranja: '#f28a1a', Rosa: '#e84f9b', Verde: '#9ccc2b',
  Azul: '#1f5fd1', Roxa: '#7b3fb0', Preta: '#1b1b1b', Vermelha: '#c62828', Vermelho: '#c62828', 'Azul-marinho': '#1c2752', 'Azul-royal': '#1f4fd8',
}
/** Cor do friso/faixa citada no nome da cor ("Azul-marinho com friso amarelo" → amarelo). */
export function corDoFriso(cor: string | null): string | null {
  const m = cor?.match(/(?:friso|faixa) ([a-zà-ú]+)/i)
  if (!m) return null
  const mapa: Record<string, string> = { amarelo: '#f5d00f', laranja: '#f28a1a', branco: '#ffffff', branca: '#ffffff', azul: '#1f5fd1' }
  return mapa[m[1].toLowerCase()] ?? null
}

export function amostra(cor: string | null): string {
  if (!cor) return '#c8c8c8'
  return AMOSTRA[cor] ?? AMOSTRA[cor.split(' ')[0]] ?? '#c8c8c8'
}

export const produtosVisiveis = () => PRODUTOS.filter(p => !p.oculto)

export function tamanhosDe(p: Produto): { tamanho: string; faixa: number }[] {
  if (p.valorUnico != null) return [{ tamanho: 'Único', faixa: 0 }]
  if (p.valorBody != null) return [{ tamanho: 'P', faixa: 0 }, { tamanho: 'M', faixa: 0 }, { tamanho: 'G', faixa: 0 }]
  return TAMANHOS
}

export function preco(escola: Escola, p: Produto, faixa: number): number {
  if (p.valorUnico != null) return p.valorUnico
  if (p.valorBody != null) return p.valorBody
  const tabela = escola.especial && p.valoresEspecial ? p.valoresEspecial : p.valores!
  return tabela[faixa]
}

export function precoDoTamanho(escola: Escola, p: Produto, tamanho: string): number {
  const t = tamanhosDe(p).find(x => x.tamanho === tamanho)
  return preco(escola, p, t?.faixa ?? 0)
}

export function menorPreco(escola: Escola, p: Produto): number {
  return Math.min(...tamanhosDe(p).map(t => preco(escola, p, t.faixa)))
}

/** Cores que o cliente pode escolher para a peça. [''] = peça sem cor própria (body, balé, futebol). */
export function coresDe(escola: Escola, p: Produto): string[] {
  if (p.valorUnico != null || p.valorBody != null) return ['']
  if (p.chave === 'algodao' && escola.algodao) return [escola.algodao]
  if (p.corDaCamiseta) return escola.camiseta
  return [escola.inferior ?? 'Cor a confirmar']
}

// --- Configuração que ainda depende do Pedro -------------------------------------
// Ficam em variáveis de ambiente da Vercel para mudar sem mexer no código.

/**
 * A Nice tem dois WhatsApp: o da confecção e o da mãe do Pedro. Cada escola cai em um
 * deles (`Escola.whatsapp`). Só dígitos com DDI
 * (ex.: 5544999990000). Número vazio = o WhatsApp abre e o cliente escolhe o contato.
 */
export const WHATSAPP: Record<'confeccao' | 'mae', string> = {
  confeccao: (process.env.NEXT_PUBLIC_UNIFORMES_WHATSAPP_CONFECCAO ?? '').replace(/\D/g, ''),
  mae: (process.env.NEXT_PUBLIC_UNIFORMES_WHATSAPP_MAE ?? '').replace(/\D/g, ''),
}

/**
 * Último dia (AAAA-MM-DD) para pedir com entrega antes do início das aulas. Regra do
 * Pedro (22/12/2026): quem pede antes do dia 04/01/2027 (volta das férias) recebe antes
 * das aulas; quem pede depois recebe em 25 dias úteis.
 */
export const DATA_LIMITE = process.env.NEXT_PUBLIC_UNIFORMES_DATA_LIMITE || '2027-01-03'

/** Prazo de quem pede depois da data limite — o mesmo padrão do sistema (regra 5 do CLAUDE.md). */
export const DIAS_UTEIS_DEPOIS = 25

/** Chave Pix (e-mail) para o sinal, a única desde 23/12/2026 (a do celular saiu). O Pix vai direto para a conta da Nice, sem passar pelo Asaas (sem tarifa). */
export const CHAVE_PIX = process.env.NEXT_PUBLIC_UNIFORMES_CHAVE_PIX || 'niceconfeccoess@gmail.com'

/** Nome que aparece no banco ao pagar o Pix, para a cliente conferir (cobrança C6 enviada pelo Pedro em 23/12/2026). */
export const TITULAR_PIX = 'Pedro Henrique Benedetti'

export const FORMAS_SINAL = ['Pix', 'Cartão de débito', 'Cartão de crédito'] as const
export type FormaSinal = (typeof FORMAS_SINAL)[number]
export const MAX_PARCELAS = 6

/**
 * Taxas do Asaas que o Pedro passou em 22/12/2026 (por voz; conferir no painel do Asaas).
 * O valor no cartão é recalculado para a Nice receber o valor cheio da tabela:
 * valor no cartão = (valor + fixo) / (1 − percentual). O Pix vai direto, sem taxa.
 * O cliente vê o valor de cada forma ANTES de escolher (preço diferente por forma de
 * pagamento é permitido, desde que informado).
 */
const TAXAS: Record<'debito' | 'avista' | 'parcelado', { percentual: number; fixo: number }> = {
  debito: { percentual: 1.89, fixo: 0.35 },
  avista: { percentual: 2.99, fixo: 0.49 },
  parcelado: { percentual: 3.49, fixo: 0.49 },
}

export function valorNaForma(valor: number, forma: FormaSinal, parcelas = 1): number {
  if (forma === 'Pix') return valor
  const t = forma === 'Cartão de débito' ? TAXAS.debito : parcelas > 1 ? TAXAS.parcelado : TAXAS.avista
  return Math.ceil(((valor + t.fixo) / (1 - t.percentual / 100)) * 100) / 100
}

// --- Mensagem do pedido -----------------------------------------------------------

export type ItemCarrinho = { chave: string; nome: string; tamanho: string; cor: string; quantidade: number; valor: number }

export type DadosCliente = {
  responsavel: string
  telefone: string
  aluno: string
  turma: string
  formaSinal: FormaSinal
  /** Só vale para cartão de crédito. */
  parcelas: number
  observacoes: string
}

const moeda = (v: number) => v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

function somarDiasUteis(inicio: Date, dias: number): Date {
  const d = new Date(inicio)
  let n = 0
  while (n < dias) {
    d.setDate(d.getDate() + 1)
    if (d.getDay() !== 0 && d.getDay() !== 6) n++
  }
  return d
}

/** O pedido feito agora ainda entra na leva de antes das aulas? */
export function dentroDoPrazoDasAulas(agora: Date): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(DATA_LIMITE)) return false
  // Data local, nunca new Date('AAAA-MM-DD'), que é UTC e volta um dia no Brasil.
  const [a, m, d] = DATA_LIMITE.split('-').map(Number)
  return agora <= new Date(a, m - 1, d, 23, 59, 59)
}

/** Dias que faltam até o fim da data limite (0 = hoje é o último dia). null = já passou. */
export function diasAteLimite(agora: Date): number | null {
  if (!dentroDoPrazoDasAulas(agora)) return null
  const [a, m, d] = DATA_LIMITE.split('-').map(Number)
  const hoje = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate())
  return Math.round((new Date(a, m - 1, d).getTime() - hoje.getTime()) / 86400000)
}

export function dataLimiteTexto(): string {
  const [a, m, d] = DATA_LIMITE.split('-').map(Number)
  return new Date(a, m - 1, d).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' })
}

/**
 * Regra de preço por data (Pedro, 23/12/2026): até a data limite vale a tabela ATUAL (a que
 * está neste arquivo, que é a de 2026 na prática). A partir de 04/01 o valor é reajustado;
 * quando a Nice mandar a tabela nova, ela substitui os valores daqui.
 */
export function textoValor(agora: Date): string {
  return dentroDoPrazoDasAulas(agora)
    ? `valor atual, garantido para pedidos até ${dataLimiteTexto()}`
    : 'valor reajustado de 2027 (a Nice confirma o valor final)'
}

export function textoPrazo(agora: Date): string {
  if (dentroDoPrazoDasAulas(agora)) return 'antes do início das aulas'
  const previsao = somarDiasUteis(agora, DIAS_UTEIS_DEPOIS)
  return `em até ${DIAS_UTEIS_DEPOIS} dias úteis (previsão: ${previsao.toLocaleDateString('pt-BR')})`
}

export const sinalDe = (total: number) => Math.round(total * 50) / 100

function linhaSinal(sinal: number, c: DadosCliente): string {
  const noCartao = valorNaForma(sinal, c.formaSinal, c.parcelas)
  if (c.formaSinal === 'Cartão de crédito' && c.parcelas > 1) {
    return `*Sinal agora (cartão de crédito em ${c.parcelas}x):* ${moeda(noCartao)} (${c.parcelas}x de ${moeda(Math.ceil((noCartao / c.parcelas) * 100) / 100)})`
  }
  return `*Sinal agora (${c.formaSinal === 'Pix' ? 'Pix' : c.formaSinal.toLowerCase()}):* ${moeda(noCartao)}`
}

export function totalDe(itens: ItemCarrinho[]): number {
  return Math.round(itens.reduce((s, i) => s + i.valor * i.quantidade, 0) * 100) / 100
}

export function numeroDoPedido(agora: Date): string {
  const dd = String(agora.getDate()).padStart(2, '0')
  const mm = String(agora.getMonth() + 1).padStart(2, '0')
  const sufixo = String(Math.floor(Math.random() * 9000) + 1000)
  return `U-${dd}${mm}-${sufixo}`
}

/** A mensagem aprovada pelo Pedro em 16/12/2026, com o sinal de 50% pedido em 22/12/2026. Asteriscos = negrito no WhatsApp. */
export function mensagemDoPedido(numero: string, escola: Escola, itens: ItemCarrinho[], cliente: DadosCliente, agora: Date): string {
  const total = totalDe(itens)
  const sinal = sinalDe(total)
  const restante = Math.round((total - sinal) * 100) / 100
  const pecas = itens.reduce((s, i) => s + i.quantidade, 0)
  const linhas = itens.map(i => {
    const nome = i.cor ? `${i.nome} ${i.cor.toLowerCase()}` : i.nome
    return `${i.quantidade}x ${nome} (tam. ${i.tamanho}) · ${moeda(i.valor)} = ${moeda(i.valor * i.quantidade)}`
  })
  const aluno = cliente.turma ? `${cliente.aluno} (${cliente.turma})` : cliente.aluno
  const hora = agora.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
  const comoPagar = cliente.formaSinal === 'Pix'
    ? `👉 Pague o sinal no Pix (chave: ${CHAVE_PIX}) e mande o comprovante nesta conversa.`
    : '👉 A Nice responde com o link para pagar no cartão.'

  return [
    '✅ *Pedido de uniforme pelo site*',
    '',
    `🧾 *Pedido:* ${numero}`,
    `👤 *Cliente:* ${cliente.responsavel}`,
    `📱 *WhatsApp:* ${cliente.telefone}`,
    `🎒 *Aluno:* ${aluno}`,
    `🏫 *Escola:* ${escola.nome}`,
    `📅 *Pedido feito em:* ${agora.toLocaleDateString('pt-BR')} às ${hora}`,
    '',
    `👕 *Itens (${pecas} ${pecas === 1 ? 'peça' : 'peças'}):*`,
    ...linhas,
    '',
    `💰 *Total: ${moeda(total)}*`,
    `🏷️ *Preço:* ${textoValor(agora)}`,
    '💵 *Pagamento:* sinal de 50% para confirmar o pedido',
    linhaSinal(sinal, cliente),
    `*Restante na entrega:* ${moeda(restante)}`,
    '*Status:* aguardando o sinal',
    comoPagar,
    '',
    `📦 *Entrega:* ${textoPrazo(agora)}`,
    '📍 *Retirada:* na Nice Confecções',
    ...(cliente.observacoes ? [`📝 *Obs.:* ${cliente.observacoes}`] : []),
  ].join('\n')
}

export function linkWhatsApp(texto: string, escola: Escola): string {
  const numero = WHATSAPP[escola.whatsapp ?? 'mae']
  const destino = numero ? `https://wa.me/${numero}` : 'https://wa.me/'
  return `${destino}?text=${encodeURIComponent(texto)}`
}
