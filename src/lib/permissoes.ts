// FONTE ÚNICA de regras de perfil.
//
// Toda decisão de "quem pode ver/fazer o quê" sai daqui — middleware, sidebar e
// telas. Não espalhe `if (perfil === 'costureira')` por componente: adicionar um
// perfil novo deve ser mexer só neste arquivo.
//
// Os valores de Perfil espelham o CHECK da tabela `equipe` no banco:
//   check (perfil in ('gestor', 'recepcionista', 'designer', 'corte',
//                     'costureira', 'estamparia_serigrafia',
//                     'estamparia_sublimacao', 'acabamento'))
//
// O mesmo conjunto é lido no banco pela função `public.meu_perfil()`, usada pelas
// policies de RLS do Kanban. Ao mexer no CHECK, mexa nos dois lados.

export type Perfil =
  | 'gestor'
  | 'recepcionista'
  | 'designer'
  | 'corte'
  | 'costureira'
  | 'estamparia_serigrafia'
  | 'estamparia_sublimacao'
  | 'acabamento'

export const PERFIS: Perfil[] = [
  'gestor',
  'recepcionista',
  'designer',
  'corte',
  'costureira',
  'estamparia_serigrafia',
  'estamparia_sublimacao',
  'acabamento',
]

export const PERFIL_LABEL: Record<Perfil, string> = {
  gestor: 'Gestor',
  recepcionista: 'Recepcionista',
  designer: 'Designer',
  corte: 'Corte',
  costureira: 'Costureira',
  estamparia_serigrafia: 'Estamparia Serigrafia',
  estamparia_sublimacao: 'Estamparia Sublimação',
  acabamento: 'Acabamento/Embalagem',
}

/** Rótulo curto, para caber em etiqueta de cartão do Kanban. */
export const PERFIL_LABEL_CURTO: Record<Perfil, string> = {
  gestor: 'Gestor',
  recepcionista: 'Recepção',
  designer: 'Designer',
  corte: 'Corte',
  costureira: 'Costura',
  estamparia_serigrafia: 'Serigrafia',
  estamparia_sublimacao: 'Sublimação',
  acabamento: 'Acabamento',
}

type Permissoes = {
  /** Prefixos de rota liberados, ou 'todas' para acesso irrestrito. */
  rotas: string[] | 'todas'
  /** Para onde mandar o usuário ao entrar ou ao tentar uma rota proibida. */
  rotaInicial: string
  criarPedido: boolean
  editarPedido: boolean
  excluirPedido: boolean
  /** Marcar avanço de setor na tela de produção, e marcar etapa como não aplicável. */
  editarProducao: boolean
  /**
   * Mudar o FLUXO de um pedido: arrastar para reordenar as etapas, adicionar
   * etapa e criar etapa no catálogo (`etapas_producao`).
   *
   * Separado de `editarProducao` de propósito. Quem está trabalhando no pedido
   * sabe se ele passa por uma etapa — por isso marcar "não se aplica" é de
   * todos. Já a SEQUÊNCIA da produção é decisão de quem gerencia a produção, e
   * etapa criada errada no celular do chão de fábrica polui o pedido de um
   * jeito que só aparece quando a ficha sai impressa.
   */
  editarFluxoProducao: boolean
  /**
   * Ver QUALQUER valor em dinheiro de um pedido: parcelas, total, pago,
   * restante, valor unitário de peça, vetorização.
   *
   * Os perfis de chão de fábrica precisam saber o QUE produzir, não por quanto
   * foi vendido. Já era a intenção quando `/dashboard`, `/relatorios` e
   * `/tabela-precos` ficaram fora das rotas deles — mas o detalhe do pedido
   * continuava mostrando a seção de Pagamentos, porque não havia flag para
   * consultar. Esta é a flag.
   *
   * Vale também para o que sai na IMPRESSÃO: a ficha A4 do pedido tem uma
   * página final de resumo e pagamento, e ela só existe para quem pode ver
   * dinheiro — senão o vazamento só muda de suporte.
   */
  verFinanceiro: boolean
  /**
   * Criar, editar, mover e excluir quadros, listas e cartões do Kanban.
   * Sem isso, /quadros abre em modo leitura: sem drag e sem botões.
   *
   * Espelha a RLS: no banco, as policies de escrita em quadros/listas/cards só
   * aceitam gestor e recepcionista. Isto aqui é a mesma regra na interface — a
   * tela não oferece o que o banco recusaria.
   */
  editarKanban: boolean
  /**
   * Pedir que um pedido possa ir para produção sem pagamento registrado
   * ("pagar na retirada", para cliente fiel).
   *
   * Pedir não libera nada: a solicitação nasce pendente e o pedido segue
   * barrado até alguém com `aprovarExcecaoPagamento` decidir.
   */
  solicitarExcecaoPagamento: boolean
  /**
   * Decidir (aprovar ou recusar) essa liberação.
   *
   * É a ÚNICA permissão em que gestor e recepcionista divergem — por isso
   * `RECEPCIONISTA` deixou de ser o mesmo objeto que `ACESSO_TOTAL`. O Pedro
   * quis que a Kalomira pudesse pedir, mas que a decisão fosse dele.
   *
   * A checagem existe também no BANCO, num trigger sobre `pedidos`
   * (migration 013): aqui a tela não oferece o botão, lá a gravação é
   * recusada. Diferente de `verFinanceiro`, que é só interface.
   */
  aprovarExcecaoPagamento: boolean
  /**
   * Excluir um lançamento de terceirizada.
   *
   * Editar é de gestor e recepcionista (as duas únicas com a rota); excluir
   * é só do gestor, porque um envio apagado leva junto o histórico de
   * pagamento daquele prestador e não tem desfazer.
   */
  excluirTerceirizada: boolean
  /**
   * Responder "Já foi entregue?" e registrar/confirmar/desfazer "Aguardando o
   * cliente" (Fase I). Só gestor e recepcionista — decisão do Pedro. No banco,
   * `pedidos_write` (009) já restringe a escrita a esses dois perfis.
   */
  responderEntrega: boolean
  /**
   * Ver e usar o painel de Recados (Fase J) — mandar e receber mensagem com
   * qualquer outra pessoa da equipe.
   *
   * `true` para os 8 perfis: decisão do Pedro foi "todos mandam e recebem
   * recado", diferente de `editarKanban`/`responderEntrega`, que são só
   * gestão. A privacidade da conversa em si (só remetente e destinatário
   * leem) é regra de RLS, não desta permissão.
   */
  usarRecados: boolean
  /**
   * Almoxarifado (Fase K): cadastrar e editar material — só isso. Só gestão.
   *
   * No banco, as policies de insert/update em `materiais` aceitam só gestor e
   * recepcionista (migration 019) — isto aqui é a mesma regra na interface.
   */
  editarAlmoxarifado: boolean
  /**
   * Almoxarifado (Fase K): movimentar o estoque — dar entrada de compra,
   * fechar corte (saída + sobra) e ajustar.
   *
   * Separado de `editarAlmoxarifado` porque o Marquinhos (corte) recebe a
   * compra, lança a sobra e corrige o estoque, mas não cadastra material
   * (respostas do Pedro, 15/10/2026). No banco, `estoque_mov_insert`
   * (migration 020) aceita gestor, recepcionista e corte, e o trigger
   * descarta o custo gravado pelo corte — ele não vê nem grava preço.
   */
  movimentarEstoque: boolean
}

/** Gestor: tudo, inclusive decidir sobre a exceção de pagamento. */
const ACESSO_TOTAL: Permissoes = {
  rotas: 'todas',
  rotaInicial: '/dashboard',
  criarPedido: true,
  editarPedido: true,
  excluirPedido: true,
  editarProducao: true,
  editarFluxoProducao: true,
  editarKanban: true,
  verFinanceiro: true,
  solicitarExcecaoPagamento: true,
  aprovarExcecaoPagamento: true,
  excluirTerceirizada: true,
  responderEntrega: true,
  usarRecados: true,
  editarAlmoxarifado: true,
  movimentarEstoque: true,
}

/**
 * Recepcionista: o mesmo acesso do gestor, MENOS a decisão sobre pagar na
 * retirada (ela pede, ele decide) e MENOS excluir lançamento de terceirizada.
 *
 * Até aqui os dois perfis compartilhavam literalmente o mesmo objeto. O
 * spread deixa explícito quais campos divergem: cada divergência nova aparece
 * nesta lista em vez de se esconder numa cópia inteira do objeto.
 */
const RECEPCIONISTA: Permissoes = {
  ...ACESSO_TOTAL,
  aprovarExcecaoPagamento: false,
  excluirTerceirizada: false,
}

/**
 * Chão de fábrica: lê pedidos, opera a tela de produção, lê o Kanban, e nada
 * além disso. Sem /dashboard — ele expõe faturamento e total de clientes.
 * Sem /entregas também, de propósito: marcar como entregue muda o status do
 * pedido, mesma ação que já é exclusiva de quem tem `editarPedido`.
 *
 * Um objeto compartilhado, e não seis cópias: enquanto os perfis de produção
 * tiverem o mesmo acesso, isso fica dito uma vez só. Quando um deles precisar
 * divergir, ele ganha o próprio objeto.
 */
const LEITURA_PRODUCAO: Permissoes = {
  rotas: ['/pedidos', '/producao', '/quadros', '/perfil'],
  rotaInicial: '/producao',
  criarPedido: false,
  editarPedido: false,
  excluirPedido: false,
  editarProducao: true,
  editarFluxoProducao: false,
  editarKanban: false,
  verFinanceiro: false,
  solicitarExcecaoPagamento: false,
  aprovarExcecaoPagamento: false,
  excluirTerceirizada: false,
  responderEntrega: false,
  usarRecados: true,
  editarAlmoxarifado: false,
  movimentarEstoque: false,
}

/**
 * Corte: o mesmo acesso do resto da produção, MAIS o almoxarifado (Fase K) —
 * vê o estoque, dá entrada, fecha corte e ajusta, mas não cadastra nem edita
 * material e não vê R$ (`verFinanceiro` continua `false`, herdado). É o
 * primeiro perfil de produção a divergir de `LEITURA_PRODUCAO`, o caso
 * previsto no comentário acima.
 */
const CORTE: Permissoes = {
  ...LEITURA_PRODUCAO,
  rotas: [...(LEITURA_PRODUCAO.rotas as string[]), '/almoxarifado'],
  movimentarEstoque: true,
  editarAlmoxarifado: false,
}

export const PERMISSOES: Record<Perfil, Permissoes> = {
  // Gestor e recepcionista continuam com acesso total às telas; a única
  // diferença entre os dois é quem decide a exceção de pagamento.
  gestor: ACESSO_TOTAL,
  recepcionista: RECEPCIONISTA,

  designer: LEITURA_PRODUCAO,
  corte: CORTE,
  costureira: LEITURA_PRODUCAO,
  estamparia_serigrafia: LEITURA_PRODUCAO,
  estamparia_sublimacao: LEITURA_PRODUCAO,
  acabamento: LEITURA_PRODUCAO,
}

/** Rotas que não exigem sessão. */
export const ROTAS_PUBLICAS = ['/login']

export function ehRotaPublica(pathname: string): boolean {
  return ROTAS_PUBLICAS.some(r => pathname === r || pathname.startsWith(r + '/'))
}

/**
 * Rotas ABERTAS: qualquer um entra, com ou sem login, e quem está logado NÃO é
 * mandado para a rota inicial (diferente de /login). Hoje só o site de pedidos de
 * uniformes, que o cliente da escola abre pelo link do WhatsApp. Não leem nem
 * gravam o banco.
 */
export const ROTAS_ABERTAS = ['/uniformes']

export function ehRotaAberta(pathname: string): boolean {
  return ROTAS_ABERTAS.some(r => pathname === r || pathname.startsWith(r + '/'))
}

export function permissoesDe(perfil: Perfil): Permissoes {
  // O fallback é o acesso mais restrito, nunca o mais amplo: perfil
  // desconhecido (linha nova em `equipe` sem código correspondente aqui) entra
  // como chão de fábrica, não como gestor.
  return PERMISSOES[perfil] ?? LEITURA_PRODUCAO
}

/**
 * O perfil pode abrir esta rota? Compara por prefixo, então '/pedidos' libera
 * também '/pedidos/[id]'.
 */
export function podeAcessarRota(perfil: Perfil, pathname: string): boolean {
  const { rotas } = permissoesDe(perfil)
  if (rotas === 'todas') return true
  return rotas.some(r => pathname === r || pathname.startsWith(r + '/'))
}

export function rotaInicialDe(perfil: Perfil): string {
  return permissoesDe(perfil).rotaInicial
}
