# Changelog

> **Toda sessão de trabalho registra aqui o que fez antes de encerrar.** Adicione as
> mudanças em `[Não lançado]`, agrupadas por Adicionado / Alterado / Corrigido / Removido /
> Segurança. Ao publicar uma versão, mova o bloco para uma seção com data ISO (AAAA-MM-DD).

Formato baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.1.0/).

## [Não lançado]

### Site público de pedidos de uniformes (22/12/2026)
- Nova rota aberta `/uniformes`, sem login: o cliente escolhe a escola (as 10 da tabela 2027), monta o pedido
  com cor, tamanho e quantidade, preenche os dados e o WhatsApp abre com o pedido escrito no formato aprovado
  pelo Pedro em 16/12. Nada é gravado no banco.
- Preços 2027 em `src/lib/uniformes/catalogo.ts`; tabela especial de camisetas só para o Centro Educacional
  Transformar. Itens com * (preço sem reajuste) marcados; balé e futebol escondidos até a Nice dizer as escolas.
- Sinal de 50%: Pix direto na chave da Nice (sem taxa); débito, crédito à vista e crédito em até 6x com a taxa
  do Asaas embutida no valor mostrado ao cliente (taxas passadas por voz, conferir no painel do Asaas).
- Prazo: pedido até 03/01/2027 entrega antes das aulas; depois, 25 dias úteis.
- `ROTAS_ABERTAS`/`ehRotaAberta` em `permissoes.ts`; o middleware libera essas rotas antes de consultar o Supabase.
- Divisão dos WhatsApp (23/12): Walter Fortunato, Waldemar Ramos, Jardim Encantado / Nascimento & Goes e a nova
  NEI Profa. Olga Franco Custódio (vermelhinho, peças a confirmar) vão para a confecção; as outras, para o da mãe.
- Novo visual (23/12, pedido do Pedro: "mais visual e simples"): topo com a promessa e o quadro "Prazo e preço",
  cards de escola com desenho do uniforme nas cores dela (`Desenho.tsx`, até chegarem as fotos com modelo),
  busca de escola, catálogo em grade com atalho por tipo de peça, desenho da peça na cor escolhida,
  carrinho com miniaturas. Campo `capa` em cada escola já pronto para a foto.
- Regra de preço e prazo (23/12): a tabela do site vale como preço atual para pedidos até 03/01, com entrega
  antes das aulas; a partir de 04/01, preço reajustado de 2027 (valores ainda virão) e entrega em 25 dias úteis.
  A mensagem do WhatsApp ganhou a linha "Preço".
- Olga Franco: camiseta branca, short vermelho com friso branco, tabela geral.
- Redesenho completo (23/12, Pedro achou o anterior "feio, cara de IA"): direção "Cores da escola", escolhida
  por ele entre 3 mockups, planejada com 10 especialistas (plano: https://claude.ai/artifact/HZqCsTPMzyLpa9YotzszgW).
  Topo amarelo com luz e peças em camadas; cada escola num cartão da cor do uniforme (`COR_ESCOLA`, contraste AA
  conferido); depois de escolher, o cabeçalho e os fundos ficam na cor dela. Fotos das peças recortadas
  (`public/uniformes/recorte/*.webp`, fundo removido com rembg; a calça da Favo de Mel ficou de fora porque a foto é
  só um detalhe do bolso). Peça abre uma folha de baixo: tamanho em botões, "Não sei o tamanho" pela idade, cor com
  o nome escrito, quantidade. Sacola em folha. Telas: escola → peças → seus dados → pagamento → pronto ("Você apertou
  a setinha verde?"). Sem jargão ("metade agora"); taxa do cartão em reais. Erros escritos no campo; máscara do
  telefone. Botão voltar do celular volta uma tela (histórico herda o estado do roteador do Next, senão a página
  recarrega) e o pedido fica salvo no aparelho (`nice-uniformes-v1`). Link `?escola=ciclo` abre direto na escola.
  Estilo próprio em `src/app/uniformes/uniformes.css` (tokens, tudo dentro de `.uni`), fonte Rubik e barra do
  navegador amarela em `src/app/uniformes/layout.tsx`, imagem do link no WhatsApp em `public/uniformes/og.jpg`.
- Entrada no verde da Nice (23/12, pedido do Pedro ao aprovar o redesenho): o topo da página inicial, a faixa do
  prazo, os números do "Como funciona", a cor da barra do navegador e a imagem de compartilhamento (`og.jpg`) saíram
  do amarelo para o verde da marca (`--verde` #2f7526 com luz em #3a8c2f; texto branco 5,7:1). Ao tocar numa escola,
  as telas continuam nas cores dela.
- Pix (23/12, Pedro): chave única passa a ser o e-mail niceconfeccoess@gmail.com (a do celular saiu), com o
  titular "Pedro Henrique Benedetti" na tela de pagamento para a cliente conferir no banco (`TITULAR_PIX`).
  Publicação escolhida: Netlify, como site estático só da página de uniformes (pacote fora deste repositório).
- Pendente: números dos dois WhatsApp; tabela 2027 reajustada para quem pede a partir de 04/01;
  cores da Maria Aparecida Veríssimo; fotos com modelo das escolas; QR Code do Pix.

### Menu lateral escondível e tamanho do texto (11/12/2026)
- Botão "Esconder menu" no topo da sidebar (desktop); com o menu escondido, um botão no canto traz ele de volta
  e o conteúdo usa a largura toda.
- Controle "Texto A− 100% A+" (40% a 150%) que muda só a área de conteúdo, não o menu. Clicar no % volta a 100%.
- As duas escolhas ficam em `localStorage` por aparelho; a impressão sai sempre em 100%.

### Resumo da semana no /dashboard (11/12/2026)
- /dashboard ganhou duas abas: **Resumo da semana** (abre primeiro, só gestor/recepcionista) e
  **Indicadores** (o painel da Fase H, sem mudança, movido para `Indicadores.tsx`).
- Resumo: a folha do Pedro digital — colunas por setor, cartão por cliente, vermelho = atraso da Nice,
  amarelo = prioridade, o mais atrasado em cima. Regra em `src/lib/resumoSemana.ts`.
- Pendente: confirmar o mapa etapa → setor (provisório); recado/prioridade por cartão (migration 021);
  botão Imprimir (PDF).

### Valores do pedido (27/10/2026)
- Novo pedido: o resumo mostra "Falta para acertar" (total − pago).
- Pedido: total não vira mais a soma das parcelas (regra 4 revista; pedido antigo é corrigido na leitura pela soma das peças + vetorização); a edição mostra total, pago e falta.
- Edição do pedido: botão "Adicionar peça", que recalcula o total ao salvar.
- Pendente: "Preço atacado e varejo" (aguarda esclarecimento do Pedro).


### Fase K (K3–K5) — Almoxarifado: Entrada, Fechar corte e Movimentações

Sessão de 26–27/10/2026. Spec em `docs/fase-k.md`. Sem migration nova (a 019 e a 020 já tinham
sido rodadas pelo Felipe). Commit de produção `a57290e`; a K0–K2 está em `cd2c4f9`.

**O problema:** o Pedro reportou que o almoxarifado não funcionava. No GitHub só existia a
K0–K2 (estoque, cadastro e detalhe do material). Os botões "Registrar entrada" e "Fechar corte"
e as abas apontavam para `/almoxarifado/entrada`, `/corte` e `/movimentacoes`, que **não
existiam** e caíam na página `[id]`, que tentava abrir um material chamado "entrada".

**Adicionado:**
- `/almoxarifado/entrada` (K3): compra recebida num único insert. Fornecedor (com sugestão dos
  já usados), nota fiscal, pedido opcional, itens com material/quantidade/custo e resumo
  "saldo atual → saldo depois". Custo e subtotal só para `verFinanceiro`. Mesmo material em
  duas linhas é recusado. Se gravar falhar, o formulário NÃO é limpo.
- `/almoxarifado/corte` (K4): feita para o celular. Escolhendo o pedido, vem uma linha por
  material comprado para ele, com "Usou do estoque" pré-preenchido (comprado − já saiu) e
  "Sobrou". Gera `saida` (usou) e `devolucao` (sobra) num insert só. Aviso amarelo quando o
  saldo vai ficar negativo (não bloqueia). Sem pedido, a observação é obrigatória.
- `/almoxarifado/movimentacoes` (K5): lista paginada (50), filtros de tipo, período (7 dias /
  este mês / mês passado / tudo) e busca; cards de totais por tipo SEPARADOS POR UNIDADE;
  atalho "Sobras da semana" com resumo por material; exportar CSV de todas as páginas do filtro
  (custo só com `verFinanceiro`).
- "Ajustar estoque" no detalhe do material (`AjustarModal`): "quanto tem na prateleira agora?",
  motivo (Contagem / Saldo inicial / Perda / Outro) e movimento `ajuste` com a diferença. É por
  aqui que se lança o saldo inicial.
- `SeletorPedido` (busca por número ou cliente, só pedidos ativos, só leitura) e, em
  `almoxarifado.ts`: `getFornecedores`, `getTodosMovimentos`, `somarPorUnidade`,
  `textoSomaPorUnidade`.
- Aviso verde "Entrada registrada: N itens" / "Corte fechado: …" ao voltar para o estoque
  (`guardarAviso`/`lerAviso` em `components/almoxarifado/ui.tsx`, via `sessionStorage`).

**Corrigido (durante o teste):**
- O aviso de sucesso não aparecia: no modo de desenvolvimento o React roda o efeito duas vezes
  e a segunda leitura (já vazia) apagava o aviso. Agora só grava se houver texto.

**Teste (27/10/2026, no banco de produção, material `TESTE — não usar`, depois desativado):**
entrada de 10 kg → 10; corte do mesmo pedido com Usou 10 e Sobrou 2 → 2; Usou 20 com 2 no
sistema → aviso e saldo −18 com selo "Negativo — conferir"; ajuste para 0 → +18 com o nome de
quem fez; totais de Movimentações conferidos. Testado também com o login do Marquinhos (corte).
Ficaram 6 movimentos no histórico do material de teste (movimento não se apaga, regra K-2).
Exportar CSV não foi testado por quem fez o teste automático.

### Fase J3 — aviso de recado novo e recado a partir do pedido

Sessão de 16/10/2026. Spec em `docs/fase-j.md` (Claude do Cowork), registro em
`docs/fase-j-registro.md` (Claude Code). Sem migration nova. As etapas anteriores da Fase J
já estão em commits próprios: tabela `recados` (migrations 018/018b) `17f853c`, acesso a
dados `cf6459c`, painel e conversa `ba88089`.

**Adicionado:**
- `src/components/recados/AvisoRecado.tsx`: cartão no canto quando chega recado com o painel
  fechado. Some em 8 s, pausa com mouse em cima ou foco, um cartão só por remetente (recado
  novo troca o texto). Botões "Ok" (responde e marca lido sem abrir o painel), "Responder"
  (abre a conversa) e X (fecha só o cartão, sem marcar lido). Não aparece para recado que já
  estava não lido ao carregar, nem com a conversa daquele remetente aberta.
- `src/components/recados/ClipePedido.tsx`: clipe na conversa para anexar um pedido ao
  recado, com busca por número ou cliente. O balão mostra o link para o pedido.
- `/pedidos/[id]`: botão "Mandar recado", que abre uma conversa nova já com o pedido anexado.

**Corrigido (durante o teste):**
- O Realtime assinava como `anon` e nunca entregava recado ao vivo. `assinarRecados`
  (`src/lib/recados.ts`) agora chama `realtime.setAuth(token)` antes do `.subscribe()` e
  registra no console quando a assinatura falha.
- Esc no clipe fechava a gaveta inteira; agora fecha só o popover.
- A região `role="status"` do aviso fica sempre montada, para o leitor de tela anunciar o
  primeiro recado.

### Fase I — "Aguardando o cliente" + correção de fuso nas datas

Sessão de 23/09/2026. Spec em `docs/fase-i.md` (Claude do Cowork), registro em
`docs/fase-i-registro.md` (Claude Code). Migration `017_aguardando_cliente.sql`, rodada pelo
Felipe no mesmo dia. Commits: I0 `664fea9` · I1 `062d9eb` · I2a `5e1f0f5` · I2b `2441cc0` ·
I3 `8ec3bed` · I4 `421aa99` · I5 `efd2d6d`.

**O problema:** pedido pronto que o cliente não vem buscar (falta de dinheiro, de tempo, outro
motivo) aparecia como ATRASADO no dashboard, mas o atraso não é da Nice.

**Corrigido (I0):**
- Coluna `date` do banco (`data_entrega`, `data_envio`) era lida como meia-noite UTC — em
  Brasília, 21h do dia anterior. Efeitos reais: **`/relatorios` calculava o mês anterior**
  (com setembro escolhido, título "Agosto" e 31 pedidos em vez de 26); datas de entrega
  apareciam um dia antes em `/pedidos`, `/pedidos/[id]` e na impressão; o pedido que vence
  hoje aparecia "atrasado 1 dia" no dashboard. Novas `dataLocal`/`formatarData` em `helpers.ts`.

**Adicionado:**
- Coluna `pedidos.aguardando_cliente` (jsonb, migration 017): motivo (`pagamento` /
  `sem_tempo` / `outro`), observação, previsão de retirada, quem registrou/confirmou e quando.
  Não é status novo — mesmo padrão de `excecao_pagamento`.
- `src/lib/aguardandoCliente.ts`: ponto único das regras — `prontoParaRetirada` (status
  `finalizado` OU todas as etapas concluídas), `atrasoDaNice`, `perguntarEntrega`,
  `estaAguardando`, `lembreteDevido` (todo dia, ou a partir da data combinada),
  `diasAguardando`, `motivoSugerido` (saldo em aberto → falta de pagamento).
- Permissão `responderEntrega` (só gestor e recepcionista).
- `/pedidos/[id]`: pergunta "Este pedido já foi entregue?" para pedido pronto e vencido; modal
  "O cliente ainda não retirou"; cartão "Aguardando o cliente há N dias" com lembrete diário,
  mudar motivo e desfazer. Selo no cabeçalho.
- `/entregas`: botão "Não retirou…" nos vencidos e seção "Aguardando o cliente" com pedidos,
  peças paradas e valor a receber.
- `/dashboard`: sino com "Pronto e vencido — já foi entregue?" e "Ainda aguardando o
  cliente?" (botões direto no sino); selos no topo; prazo "aguardando cliente" na tabela;
  chip "Aguardando cliente".
- `/relatorios`: seção "Aguardando o cliente" (agora + histórico do mês, por motivo) e
  **Exportar CSV** (aguardando e pedidos do mês) — abre direto no Excel.
- `src/lib/csv.ts` e `moeda()` em `helpers.ts` (valores no formato R$ 1.234,56).

**Alterado:**
- `/dashboard`: "atrasados" agora é só atraso da produção. No dia da entrega: de "6 atrasados"
  para "3 atrasados · 3 pra confirmar entrega".
- `/entregas`: critério passou a `prontoParaRetirada` — pedido `finalizado` com etapa pendente
  também entra (de 1 para 5 pedidos no dia).

**Processo:** handoff em dois arquivos — `docs/fase-i.md` só do Cowork, `docs/fase-i-registro.md`
só do Code. Motivo: duas vezes um lado gravou o documento inteiro a partir de uma cópia antiga
e apagou o que o outro tinha escrito.

### Fase H — redesign visual do `/dashboard`

Sessão de 22/09/2026, commit `6b1e99a`, sem SQL e sem mudança de schema. Feita via Cowork (edição direta dos
arquivos, sem terminal); `tsc`/`lint`/`npm run dev` rodados pelo Claude Code na máquina do
Pedro. Aprovado pelo Pedro no navegador, nos dois temas.

O `/dashboard` passa a seguir o mockup aprovado ("Painel Nice"), com os dados reais do sistema.
Estilo novo em `src/app/dashboard/painel.css`, escopado por classes `pn-*` dentro de
`.pn-painel` (não vaza para outras telas) e responsivo por container query, já que a largura
útil depende da sidebar.

**Adicionado:**
- Topo só do dashboard: busca (joga na busca da tabela), alternar tema, sino e perfil.
  O sino abre um popover com os avisos — liberações de "pagar na retirada" aguardando o
  gestor (só para quem tem `aprovarExcecaoPagamento`) e pedidos com prazo vencido; fecha com
  clique fora ou Esc. Não é uma topbar global: o `AppShell` continua só com a Sidebar.
- Pílulas de resumo (ativos, em produção, entregam em 7 dias, urgentes).
- Card principal com saudação pela hora + primeiro nome, selo "Tudo em dia"/"N atrasados",
  valor em carteira (soma de `valorTotal` dos ativos, **sem orçamentos**) e "% já recebido"
  (`valorPago` / `valorTotal`), mais ações rápidas filtradas por `podeAcessarRota`
  (Novo Pedido, Entregas, Produção, Buscar, Imprimir).
- Botão de olho para esconder os valores (estilo app de banco). A escolha fica no
  `localStorage` (`nice-ocultar-valores`), só naquele navegador.
- Donut "Pedidos por Etapa" com uma cor por status real (Orçamento rosa, Aprovado violeta,
  Ag. Pagamento âmbar, Em Produção verde Nice, Finalizado petróleo), com variantes próprias no
  tema escuro. Paleta passada no validador de contraste/daltonismo; o par rosa/petróleo fica no
  limite para deuteranopia, compensado pela legenda com nome e número.
- "Carga de Entregas" (hoje + 14 dias, por `dataEntrega`) e "Produção Geral" (média de
  `resumoProgresso` dos pedidos em produção, com aviso de ritmo).
- Rail direita: atalho para Relatórios, Próximas Entregas, Atividade Recente e citação.
- `helpers.ts`: `pecasPorCategoria` (peças por `Peca.categoria`, alimenta "Top Categorias") e
  `atividadesRecentes` (deriva de `EntradaProgresso.atualizadoPor/atualizadoEm`).

**Alterado:**
- Tabela "Pedidos Ativos": colunas Pedido (iniciais + número + cliente) · Peças (tipo + qtd) ·
  Produção (%) · Entrega · Status. Busca, os 7 chips, ordenação por `entrega_asc`, limite de 10
  em repouso, skeleton e estados vazios continuam como antes.
- Os 4 KPIs em cartão viraram as pílulas de resumo; "N clientes na base" saiu da tela
  (`getTotalClientes` não é mais chamado no dashboard).

**Limitações conhecidas (sem dado real para sustentar o que o mockup mostrava):**
- "Atividade Recente" não é log de auditoria: só aparece etapa clicada manualmente. Um log de
  verdade exigiria tabela nova (migration).
- Não há comparação com a semana anterior (sem histórico de valores); no lugar entrou
  "% já recebido".
- "Pagamento" nas ações rápidas virou "Entregas" — não existe tela própria de pagamento.

### Fase G — acessibilidade, visual, renderização e peso das listas

Sessão de 18–21/09/2026, sete commits, sem SQL. Spec completa em `docs/fase-g.md`, incluindo o
registro de execução (seção 7.1) com o que a auditoria original não previu e o que não foi
testado.

**G1 (`9c204b8`) — acessibilidade.** `aria-label` e o novo componente `Dica` (tooltip 100% CSS,
sem `useState`) em `/producao`, `FluxoEtapas` e `/pedidos`. A lixeira de "não se aplica" ganhou
o texto que faltava: ela parece "excluir" e na verdade é reversível.

**G2 — visual, quatro commits:**
- **G2.1 (`4d0e234`)** dá estado completo (`:focus-visible`, `:active`, `:disabled`) pras
  classes utilitárias e resolve o "ghost card" (`.card` tinha borda **e** sombra).
- **G2.2 (`2d2cc5e`)** cria `.btn-icone` (alvo de toque ≥24×24px) pra `/pedidos`,
  `/terceirizadas` e `FluxoEtapas` (achado novo, não previsto na auditoria original), e troca
  `opacity-0 group-hover` por presença permanente em `/pedidos`.
- **G2.3 (`94c6c71`)** corrige o contraste do chip "não se aplica" (4,39:1 → 6,87:1) e a
  informação errada que o projeto tinha sobre isso; cria `.num` (`tabular-nums`) e tematiza
  `::selection`.
- **G2.4 (`8277d72`)** dá skeleton (`useSkeletonDelay`, atraso de 200ms pra não piscar),
  `aria-busy`/`role="status"`, faixa de erro visível e estados vazios que ensinam pras 6 telas
  de lista.

**G3 (`01978ad`) — renderização.** `useMemo` nos filtros/ordenação de `/pedidos`, `/dashboard`
e `/producao`; busca via `startTransition` pra não travar a digitação; `<LinhaPedido>` e
`<CardPedidoProducao>` memoizados com `React.memo`, com os callbacks estabilizados via
`useCallback` — sem isso o memo não faz efeito nenhum.

**G4 — peso das listas, dois commits:**
- **`0a12082`** mata o refetch total de `/producao`: antes, cada clique de setor recarregava
  `getPedidos()` + `carregarEtapas()` inteiros; agora `FluxoEtapas` devolve o progresso já
  gravado e só aquele pedido atualiza no estado local (mesmo padrão do Kanban).
- **`4e4bbe2`** cria `getPedidosLista`/`getTotalClientes` (`store.ts`) e os usa em
  `/terceirizadas`, `/entregas`, `/dashboard` e `/pedidos` — sem `vetorizacao`/`observacoes`,
  cliente reduzido a nome/empresa/telefone, filtro de status na query.

**Medição honesta:** o tempo de `/pedidos` não caiu depois do G4 (ficou na mesma faixa,
536–1677ms) — esperado, porque a seção 1.3 da spec já tinha avisado que abaixo de ~500 pedidos
o payload não é o que trava a tela. O ganho real é o do primeiro commit do G4 (uma chamada
inteira eliminada por clique em `/producao`), não bytes por carregamento inicial.

`npx tsc --noEmit` e `npm run build` limpos em todo commit. Testado pelo Pedro no navegador a
cada sub-etapa, nos dois temas. Um susto no fechamento do G5 (`/pedidos` e `/producao` pararam
de carregar) era HMR quebrado por muitos `Fast Refresh` seguidos, não bug do G4 — resolvido
reiniciando o `npm run dev` do zero. O único teste que ficou de fora foi o clique de setor real
em `/producao` (a única gravação de verdade da fase) — decisão do Pedro, não lacuna escondida.

### Fase F — filtro de pesquisa e reforma visual do `/dashboard`

Sessão de 10/09/2026, dois commits (`4f67eec`, `e140eed`), sem SQL. Spec completa em
`docs/fase-f.md`.

**Commit 1 — filtro.** `/dashboard` ganha busca por texto + chips de status na tabela
"Pedidos Ativos" (igual `/pedidos`), com contador "`X` de `Y` pedidos ativos" e dois estados
vazios distintos ("nenhum pedido ativo" vs. "nenhum pedido casa com esse filtro" + Limpar
filtro). O limite de 10 linhas só vale em repouso — cai assim que há busca ou chip ativo. A
tabela passa a ordenar por `entrega_asc` (antes herdava a ordem crua de `getPedidos()`,
`data_entrada desc`, escondendo pedido antigo com entrega próxima fora das 10 linhas). O
predicado de busca de `/pedidos` foi extraído para `pedidoCasaComBusca` (`helpers.ts`), e as
duas telas agora chamam a mesma função. Duas funções novas compartilhadas: `prazoTexto`
(prazo em dias, com `tom` de severidade) e `FILTROS_DASHBOARD`/`FiltroDashboard` (os 7 chips
do dashboard — diferente do `FILTROS` de `/pedidos`, de propósito, porque o dashboard exclui
`entregue`/`cancelado`). Também adiciona `.eslintrc.json` (`next/core-web-vitals`), que
faltava no repo — `npm run lint` pedia configuração interativa antes de rodar.

**Commit 2 — visual.** Quatro correções: "Total de Clientes" sai da grade de KPI e vira texto
no cabeçalho; a grade de KPI vai de 5 para 4 colunas, com "Em produção" como cartão dominante
e "Urgentes"/"Entrega em 7 dias" neutros quando zeram (em vez de vermelho/laranja permanente);
as duas faixas de alerta (urgentes, aprovação pendente) viram uma linha cada, no lugar do
bloco de 3 linhas que duplicava a tabela; coluna "Produção" nova na tabela, usando a mesma
`resumoProgresso()` de `/producao`; coluna "Entrega" mostra prazo em dias (`prazoTexto`) com a
data como segunda linha; rail vermelho de 3px na primeira célula de pedido urgente.

`npx tsc --noEmit` e `npm run lint` limpos nos dois commits. Testado localmente com dados
reais (Supabase, perfil recepcionista): os 9 cenários da seção 9 parte A e a maior parte da
parte B do `docs/fase-f.md` foram confirmados na tela — busca, os 7 chips, ordenação
`entrega_asc`, os dois estados vazios, "Limpar filtro", KPIs coloridos condicionalmente, as
duas faixas (inclusive "Filtrar urgentes →" e os links `#numero`), barra de progresso
vermelha/laranja/verde e o rail. **Não testado com dados reais:** cenário de zero urgentes
(hoje há 1 urgente no banco), pedido com todas as etapas concluídas (barra 100%), pedido com
etapa marcada "não se aplica", largura de tablet/celular (a ferramenta de browser desta sessão
não conseguiu capturar screenshot em viewport redimensionado) e impressão da ficha A4 — esta
última por inspeção de código: nenhuma mudança da fase tocou `/pedidos/[id]` ou o bloco
`print:block` de lá. Teste em produção (seção 9 parte C) e reteste desses cenários ficam para
o Pedro, depois do push.

**Ajustes pré-push (revisão do Cowork), commit único antes do push.** Três correções em
`src/app/dashboard/page.tsx`/`src/lib/helpers.ts`, achadas na conferência do código contra a
spec:

- **`min-w-0`** nas duas faixas de alerta (`<span className="text-sm text-suave truncate">`):
  sem isso, item de flex não encolhe abaixo do conteúdo, e o `truncate` nunca entra em ação —
  em tela estreita o texto do resumo estourava o card e empurrava o botão "Filtrar urgentes →"
  para fora. Verificado por medição direta no DOM (`getComputedStyle`/`scrollWidth`), já que a
  automação de browser desta sessão não consegue capturar screenshot em viewport estreito.
- **`prazoTexto` ganha o campo `dias`** (dias de calendário até a entrega, `null` sem data), e
  `urgentesVencidos` no dashboard passa a contar só `dias < 0` — antes contava também
  `dias === 0` (entrega hoje), porque reaproveitava o `tom === 'atrasado'` de `prazoTexto`
  (que agrupa os dois de propósito, para efeito de COR). A cor/tom não mudou; só a contagem do
  rótulo "N já venceu" parou de incluir pedido que entrega hoje e ainda não venceu.
- A **barra de busca+chips** do `/dashboard` só aparece quando `filtrando || ativos.length >
  0` — antes aparecia mesmo com zero pedidos ativos no sistema, oferecendo filtro sobre uma
  lista vazia de verdade (diferente do caso "filtro zerou a lista", em que ela precisa
  continuar visível para o "Limpar filtro" funcionar).

`npx tsc --noEmit` e `npm run lint` limpos. Detalhe completo, inclusive a verificação por DOM
do ajuste 1, em `docs/fase-f.md` → "Ajustes pendentes — fazer ANTES do push".

### Corrigido — build de produção quebrado pelo `.eslintrc.json` da Fase F

O `.eslintrc.json` adicionado no commit `4f67eec` (Fase F, para destravar `npm run lint`) teve
um efeito colateral não previsto: `next build` também roda lint, e sem config nenhuma antes
esse passo nunca travava a build. Com o config presente, o deploy de produção do push de
10/09/2026 (commit `459da20`, `dpl_7wRAKYTJsjELEeR1p1cnyz23sRSw`) **falhou** por causa de um
erro `react/no-unescaped-entities` **pré-existente** (aspas literais em JSX) em
`src/app/pedidos/[id]/page.tsx:879` — código de antes desta sessão, que nunca tinha impedido
build nenhuma até agora. Corrigido trocando as aspas por `&quot;` (commit `82b2967`). Deploy
seguinte confirmado `● Ready` em produção (`dpl_3cDdycHYbu9hQCcuPiosxJ9QUM3f`). Produção ficou
servindo a versão anterior (sem Fase E/F) por cerca de 3 minutos entre o deploy que falhou e o
que corrigiu — nenhuma ação manual foi necessária além do push do fix.

### Fase E — fechamento do E2 (dois logins novos)

Fechamento documental em 10/09/2026, do trabalho de banco feito pelo Felipe em 05/09/2026.
Spec e registro completos em `docs/fase-e.md`. Só docs — sem código.

**O que foi feito no banco (por fora desta sessão, pelo Felipe, no SQL Editor):**

```sql
-- E2-b: usuários criados no painel Authentication → Users, Auto Confirm marcado
--   marquinho@niceconfec.app  (não "marquinhos" — sem o "s")
--   nice@niceconfec.app

-- E2-c: ligação com equipe, por UID (o insert por e-mail original rodou antes dos
-- usuários existirem e gravou zero linhas em silêncio — refeito depois, por UID)
insert into public.equipe (nome, perfil, auth_user_id)
select 'Marquinhos', 'corte', u.id
  from auth.users u
 where u.email = 'marquinho@niceconfec.app'
   and not exists (select 1 from public.equipe e where e.auth_user_id = u.id);

insert into public.equipe (nome, perfil, auth_user_id)
select 'Nice', 'gestor', u.id
  from auth.users u
 where u.email = 'nice@niceconfec.app'
   and not exists (select 1 from public.equipe e where e.auth_user_id = u.id);
```

Conferido com `select` (E2-d): 2 linhas, `corte`/`gestor`, `confirmado = true` nas duas —
`equipe` vai de 7 para 9 pessoas cadastradas. `corte` deixa de ser um perfil sem ninguém;
`designer` e `acabamento` continuam vazios.

**Descoberta da auditoria (E2-a), não documentada até agora:** `equipe` tem duas colunas a
mais do que o `CLAUDE.md` registrava — `ativo` (`boolean`, default `true`) e `created_at`
(default `now()`). Conferido com `grep -rn "ativo" src/`: **nenhum código do repo filtra por
essa coluna** — nem `middleware.ts`, nem `AuthProvider.tsx`, nem `kanban.ts`. Na prática,
**marcar `ativo = false` não tira acesso de ninguém**: a pessoa continua logando e continua
aparecendo no seletor "Pessoas específicas" do Kanban. Registrado no `CLAUDE.md` para não
virar uma suposição errada no dia em que alguém tentar desativar alguém por ali.

**Pendente, não testado nesta sessão:** os dois testes de login (Marquinhos como `corte`,
Nice como `gestor`) descritos em `docs/fase-e.md` → "Teste do E2" — dependem do Felipe ou do
Pedro entrarem de verdade, e não foram executados. Sem resultado inventado aqui.

### Fase E1-b — `/pedidos`: entregue/cancelado não sobem mais ao topo na ordem por entrega

Sessão de 04/09/2026, seguindo o E1 abaixo. Decisão do Felipe, tomada ao vivo (o documento
`docs/fase-e.md` tinha prometido escrever esta definição depois, mas não chegou a escrevê-la
antes desta execução): empurrar pedidos `entregue`/`cancelado` para o fim da lista **só** nas
duas ordens por entrega (`entrega_asc`/`entrega_desc`), mantendo o filtro padrão em "Todos".

Só `src/app/pedidos/page.tsx` mudou. `ordenarPedidos` e `ORDENS_DATA` (`helpers.ts`)
continuam intocados — a tela agora particiona a lista já filtrada em "ativos" (status
diferente de `entregue`/`cancelado`) e "finalizados", ordena cada grupo com a mesma função de
sempre e concatena ativos primeiro, mas só quando a ordem escolhida é uma das duas por
entrega. Nas ordens por entrada o comportamento não mudou em nada, e `/producao` não foi
tocado.

`npx tsc --noEmit` e `npm run build` limpos. Reteste local confirmou: 0 de 10 primeiros
pedidos são `entregue`/`cancelado` com "Entrega mais próxima" (eram 10 de 10 antes do
E1-b); mesma partição confirmada em "Entrega mais distante"; "Mais recentes primeiro"
confirmado sem partição (entregue aparece misturado, como sempre apareceu). Detalhe completo
em `docs/fase-e.md` → "Registro de execução" → E1-b.

### Fase E1 — `/pedidos` abre por entrega mais próxima (código commitado; passo PAUSADO)

Sessão de 04/09/2026. Um arquivo, sem SQL: `src/app/pedidos/page.tsx` — o `useState` da
ordem passou de `'entrada_desc'` para `'entrega_asc'`, igual ao padrão que `/producao` já
usava. Quem já tinha escolhido uma ordem em `/pedidos` (chave `nice-ordem-pedidos` no
`localStorage`) não sente diferença nenhuma — o `useEffect` existente sobrescreve o padrão.

`npx tsc --noEmit` e `npm run build` limpos.

**Medição obrigatória do documento (`docs/fase-e.md`) deu problema: 10 de 10 dos primeiros
pedidos são `entregue`/`cancelado`.** Isso é o efeito colateral que o documento avisou para
medir antes de fechar o passo — `/pedidos` lista todos os status por padrão, e ordenar por
entrega mais próxima crescente põe pedidos entregues há meses no topo, empurrando os pedidos
que realmente estão por vir para baixo. Resultado pior que o padrão anterior.

Por instrução do próprio documento ("se forem 3 ou mais dos 10, pare o passo E1 aí"), o passo
foi **pausado**: código e commit ficam como estão, sem consertar o efeito colateral por conta
própria (mudaria o comportamento da tela sem o Felipe ter pedido isso). Decisão de como
corrigir (empurrar entregue/cancelado para o fim, mudar o filtro padrão de status, ou outra
saída) fica para o Felipe/Cowork definirem no próximo passo (E1-b). Ver
`docs/fase-e.md` → "Registro de execução" para a tabela completa dos 10 primeiros pedidos
medidos.

### Documentação — tabela de equipe atualizada no CLAUDE.md

Sessão de 30/08/2026. Só CLAUDE.md, nada de código. A seção `equipe` ganhou o resultado real
da auditoria de 29/08/2026 (`014_fase_d_auditoria.sql`, item 5) — quem está cadastrado hoje,
com nome e perfil: Pedro Benedetti (gestor), Kalomira (recepcionista), Alex
(estamparia_serigrafia), Davi Luiz (estamparia_sublimacao), Kezia/Regina/Vera (costureira).
`corte`, `designer` e `acabamento` seguem sem ninguém cadastrado. Fecha a pendência que
estava aberta desde 14/08/2026 e que a própria auditoria da Fase D já tinha sinalizado.

### Fase D2.2 — Visibilidade do cartão no Kanban: 5 opções, inclusive privado

Sessão de 29/08/2026. **SQL já executado antes desta sessão** — `016_cards_visibilidade.sql`
rodou e está confirmado: `cards` ganhou `membros_visiveis uuid[]`, `criado_por uuid
references equipe(id)` e `privado boolean not null default false`; a função
`meu_id_equipe()` (security definer) existe; as policies viraram `cards_select`,
`cards_insert`, `cards_update`, `cards_delete` (não existe mais `cards_write`). Este bloco é
só front-end.

#### O que existe agora

O seletor de visibilidade do cartão (criar e editar, mesmo modal) virou 5 opções
mutuamente exclusivas em vez do multi-select de perfis solto que já existia:

| Opção | Grava no banco |
|---|---|
| Todos (padrão) | `perfisVisiveis: null, membrosVisiveis: null, privado: false` |
| Só a gestão | `perfisVisiveis: ['gestor','recepcionista'], membrosVisiveis: null, privado: false` |
| Grupo (perfis) | `perfisVisiveis` com os perfis marcados, `membrosVisiveis: null`, `privado: false` |
| Pessoas específicas | `perfisVisiveis: null`, `membrosVisiveis` com os `equipe.id` marcados, `privado: false` |
| Privado (só eu) | `privado: true, perfisVisiveis: null, membrosVisiveis: null` |

- **O seletor de edição nasce na opção certa**, lendo o cartão de verdade — não em "Todos"
  por padrão. A resolução (`modoVisibilidadeDe`, `src/lib/kanban-ui.ts`) segue uma
  precedência fixa: `privado` vence tudo → `membrosVisiveis` preenchido é "Pessoas
  específicas" → `perfisVisiveis` EXATAMENTE `['gestor','recepcionista']` é "Só a gestão" →
  `perfisVisiveis` preenchido (qualquer outra combinação) é "Grupo" → o resto é "Todos".
  Importava porque boa parte dos cartões já existentes tem `perfisVisiveis` restrito.
- **"Privado" é a única opção que esconde até da gestão.** Todas as outras (Grupo, Só a
  gestão, Pessoas específicas) continuam deixando a gestão ver por trás — é a policy do
  banco que garante isso, a tela só oferece o seletor. O aviso "Só você verá este cartão.
  Nem o Pedro nem a Kalomira." fica visível o tempo todo com "Privado" marcado, não só no
  instante do clique.
- **Seletor de "Pessoas específicas"** lê `equipe` (nome + perfil) direto pelo client
  autenticado — não existe RPC pronta (`listar_equipe()` foi escrita na migration 010, Fase
  C1, que nunca rodou). Testado ao vivo: a leitura funciona sem bloqueio de RLS.
- **Ícone de cadeado no board**, sem precisar abrir o cartão: vermelho pra "Privado",
  neutro pra "Grupo"/"Só a gestão" (com os perfis) e pra "Pessoas específicas" (com a
  contagem — sem nome, porque resolver nome por id exigiria buscar a equipe inteira só pra
  desenhar o board).

#### O crítico: `criado_por` nunca pode ficar nulo num cartão restrito

A policy nova depende de `criado_por = meu_id_equipe()` como uma das cláusulas de acesso a
um cartão privado/restrito por pessoa. Sem isso, o próprio criador ficaria sem ver o que
acabou de criar.

- **`Membro` (`AuthProvider.tsx`) ganhou o campo `id`** — o `equipe.id`, não o
  `auth.users.id`. Antes só existia `nome`/`perfil`/`email`; o layout raiz (`layout.tsx`) já
  fazia a consulta certa em `equipe` por `auth_user_id`, só faltava pedir a coluna `id`
  também. Não inventei uma segunda forma de descobrir quem é o usuário — segui o caminho que
  já existia.
- **`criarCartao` (`kanban.ts`) exige `criadoPor` — não é mais opcional no tipo.** Os dois
  lugares que criam cartão (`QuadroBoard.tsx` e `CriarCartaoDoPedido.tsx`) passam
  `membro.id`. O TypeScript pegou os dois call sites na hora — nenhum ficou esquecido.
- **Cartão antigo (de antes desta fase, sem dono) que vira privado/restrito por pessoa
  "adota" o editor na hora**, dentro do mesmo `atualizarCartao`: se `cartaoEmFoco.criadoPor`
  já vier nulo e a nova visibilidade for `privado` ou tiver `membrosVisiveis`, o update grava
  `criadoPor` junto. Sem isso, qualquer um dos cartões já existentes (todos nascidos sem
  `criado_por`, porque a coluna não existia) ficaria travado pra sempre no instante em que
  alguém tentasse restringi-lo por pessoa.

#### Corrigido — mesmo bug de classe da Fase D2.1, antes de acontecer

`atualizarCartao` tinha exatamente o padrão que já causou o bug real de `atualizarTerceirizada`
(ver Fase D2.1 abaixo): `if (dados.perfisVisiveis !== undefined)`. Trocar de opção de
visibilidade manda o objeto inteiro do formulário, com `perfisVisiveis`/`membrosVisiveis`
como `null` **dentro** do objeto — a chave existe, seria só o valor que mudaria de
`!== undefined` pra `=== undefined` se alguém usasse `undefined` em vez de `null` amanhã.
Trocado para `'perfisVisiveis' in dados` / `'membrosVisiveis' in dados` antes de qualquer
teste — desta vez o bug foi pego na escrita do código, não na revisão depois.

#### Testado ao vivo (Claude in Chrome), com Pedro (gestor) e Kalomira (recepcionista)

Quadro descartável "TESTE D2.2 - APAGAR", apagado ao final:

- Cartão "Grupo (perfis)" com só `Corte` marcado (nenhum perfil de gestão): **apareceu**
  tanto pro Pedro quanto pra Kalomira, depois de um reload completo da página — confirma que
  a cláusula de gestão da policy vale mesmo sem gestor/recepcionista na lista.
- Cartão "Privado" criado pelo Pedro: apareceu pra ele, **não apareceu** pra Kalomira
  logada numa sessão separada — confirmado que "Privado" esconde até de outro perfil com
  acesso total, diferente das outras 4 opções.
- Cartão "Só a gestão" (perfisVisiveis exatamente `['gestor','recepcionista']`): reaberto,
  o seletor voltou marcado em "Só a gestão", não em "Grupo".
- Cartão real já existente com `perfisVisiveis` de 4 perfis (`CLAUDINHO BJJ`, quadro "ARTE
  SUBLIMAÇÃO"): reaberto, o seletor voltou em "Grupo" com os 4 certos marcados.
- Cartão "Pessoas específicas" marcando a Alex: reaberto, "Pessoas específicas" com a Alex
  marcada. Trocado depois para "Todos" e salvo — **reload completo confirmou
  `membrosVisiveis` null de verdade**, não só escondido na tela (o teste que existe
  justamente por causa do bug corrigido acima).

### Fase D2.1 — Cadastro de prestadores terceirizados e preço por serviço

Sessão de 29/08/2026. **Tem SQL, já executado.** O Pedro rodou `015_prestadores.sql` no SQL
Editor antes desta sessão começar — o arquivo neste repo é reconstrução do que ele colou,
igual `007_kanban.sql`. Especificação completa em `claude/Fase-D-terceirizadas-filtros-
etapas-e-visibilidade.md`, seção 2.1, no Project.

#### O que existe agora

- **Tabela `prestadores`**: nome, telefone, documento, observações, `ativo`. Nunca excluído
  pela tela — só desativado.
- **Tabela `prestador_servicos`**: um serviço com preço, de um prestador específico (ex.:
  "Bordado ponto cheio" da Vera, R$ 3,50 por peça). `unidade` é `'peca'` (escala com
  quantidade) ou `'fixo'` (não escala). Único por `(prestador_id, servico)`.
- **Seção "Prestadores" em `/terceirizadas`**: lista, criar, editar, ativar/desativar, e os
  serviços de cada um — tudo no mesmo modal (`PrestadorModal.tsx`). Um prestador NOVO não
  tem id ainda, então a seção de serviços só aparece depois de salvar; o modal não fecha ao
  criar, ele transiciona pro modo edição do registro recém-criado.
- **O formulário de lançamento troca "Prestadora" (texto livre) por um seletor de
  prestador** — com "Outro / avulso" pra não travar quem ainda não foi cadastrado — e,
  quando um prestador é escolhido, um seletor de serviço (só os ativos) que preenche
  quantidade e valor unitário.

#### Quatro regras que não podiam passar batido (e viraram regra 11 do CLAUDE.md)

1. **`valor_unitario` é copiado no momento do lançamento, nunca muda sozinho depois.** Editar
   o preço da Vera em outubro não altera lançamentos de setembro — é histórico financeiro.
2. **Quantidade × valor unitário preenche o valor combinado automaticamente, mas o campo
   continua editável.** Testado: escolher o serviço preenche 1 × R$ 3,50 = R$ 3,50; mudar a
   quantidade para 4 recalcula pra R$ 14,00; sobrescrever à mão pra R$ 20,00 e reabrir o
   lançamento mantém R$ 20,00 — o recálculo só acontece quando quantidade ou valor unitário
   mudam de novo, nunca por conta própria.
3. **`nome` continua em `terceirizadas`, preenchido a partir do prestador, mas não é FK
   obrigatória.** `prestador_id` é opcional — "outro/avulso" grava só o nome digitado.
4. **Desativar, nunca excluir.** Testado: desativar o prestador o tira do seletor de novo
   lançamento, mas o lançamento já existente que o usa continua abrindo com ele selecionado
   (marcado "(inativo)"), porque o histórico não pode perder a quem se refere.

#### Corrigido — `atualizarTerceirizada` não limpava prestador ao voltar para "avulso"

Achado na revisão do diff, antes do commit. `atualizarTerceirizada` (`store.ts`) checava
`dados.prestadorId !== undefined` para decidir se gravava `prestador_id` — mas
`handlePrestadorChange('')`, chamada ao trocar o seletor de volta pra "Outro/avulso", grava
esses 4 campos como `undefined` **dentro** do objeto do formulário, não os remove dele. A
chave existe, só o valor é `undefined`, e `!== undefined` não enxerga diferença entre isso e
"a chave nem foi mandada" — então editar um lançamento com prestador, trocar pra avulso e
salvar não limpava `prestador_id`/`servico`/`quantidade`/`valor_unitario` no banco, mesmo a
tela mostrando limpo.

Troca: as 4 checagens viraram `'campo' in dados`, que distingue as duas situações de
verdade. `avancarStatus` manda só `{ status }` — a chave nem existe ali, `in` continua
certo em não mexer nesses campos nesse caso.

Testado depois da correção: editei um lançamento com prestador vinculado, troquei pra
"Outro/avulso", salvei, recarreguei a página inteira e reabri o lançamento — os 4 campos
vieram `null`, confirmado lendo o estado que a própria tela já tinha buscado do banco (sem
chamada nova, só inspeção do que o React já carregou).

#### Testado antes do commit

Criado prestador de teste, serviço de teste, lançamento usando os dois — confirmado o
cálculo automático, a cópia congelada do valor unitário (mudei o preço do serviço depois do
lançamento: o lançamento não mudou), e o desativar/reaparecer no seletor. Lançamento de
teste excluído ao final. O prestador e o serviço de teste ficaram desativados no banco (não
há exclusão pela tela, de propósito) — nomeados "TESTE PRESTADOR D2.1 - APAGAR" e "TESTE
BUGFIX D2.1 - APAGAR" pra quem quiser limpar via SQL.

### Fase D3 — Etapas de produção por pedido: catálogo, ordem, lixeira e criar etapa

Sessão de 29/08/2026. **Tem SQL, já executado.** O Pedro rodou `014_fase_d_auditoria.sql`
primeiro — confirmou as 8 chaves canônicas presentes nos 38 pedidos existentes e nenhuma
tabela inesperada — e depois `014_etapas_producao.sql`, sem precisar de backfill. Conferido
com `select * from etapas_producao order by ordem`: as 8 linhas gravaram, todas `canonica`.

Roteiro de teste completo, feito depois da migration: marcar Silk e Sublimação como "não se
aplica" levou o percentual a 100% (não 75%) e o pedido apareceu em `/entregas`; a ficha A4
não mostrou "pendente" nos setores não aplicáveis; criar "Bordado" e arrastar pra depois do
Corte persistiu a ordem certa depois de recarregar a página; e um perfil de chão de fábrica
(o Alex) marcou "não se aplica" normalmente mas não viu a alça de arrastar, "Adicionar
etapa" nem a seção de etapas em `/configuracoes` — confirmado pelo DOM, não só pela ausência
de erro.

**Esta fase reescreve a regra 7 do CLAUDE.md**, que dizia "progresso tem 8 setores fixos".
Não é mais verdade, e a regra foi reescrita junto — deixar uma regra marcada como inviolável
em desacordo com o código é como este projeto cria a próxima confusão.

#### O problema

> "em produção quase nunca o pedido terá os 3 tipos silk, DTF e sublimação... vamos deixar
> colocar uma lixeira, excluir aquele processo, e o drag para ele conseguir mudar a ordem,
> pois ele escolhe a sequência que a produção dele irá trabalhar" — Pedro, via Felipe

A Fase C0 já tinha resolvido metade disso com o estado `nao_se_aplica`, mas só pelo modal do
Acabamento. Faltava o caminho direto, a ordem por pedido, e etapas que o sistema não tem.

#### Decisões tomadas antes de escrever código

- **Lixeira marca "não se aplica", não apaga.** Card apagado, fora da conta do percentual,
  com quem marcou e quando, e um clique desfaz. A chave nunca sai do JSONB.
- **Catálogo GLOBAL de nomes, ordem POR PEDIDO.** A primeira ideia era permitir renomear
  etapa dentro de cada pedido; foi descartada porque a mesma etapa viraria "Bordado",
  "Bordado manual" e "Bord." em pedidos diferentes, e nenhum filtro ou relatório por etapa
  sobreviveria a isso. É o mesmo erro de taxonomia divergente que a tabela de preços custou.
- **Só a gestão mexe no fluxo.** Marcar "não se aplica" é de todos os 8 perfis (quem está
  no pedido sabe se ele passa por ali). Reordenar, adicionar e criar etapa é
  `editarFluxoProducao`, flag nova: só gestor e recepcionista.

#### 1. `etapas_producao` — o catálogo (migration 014)

`chave` (pk) · `rotulo` · `ordem` · `ativa` · `canonica`. Semeada com as 8 canônicas, com os
rótulos idênticos aos de `SETOR_LABELS`.

- **`chave` identifica a etapa, nunca o rótulo.** Etapa criada pelo Pedro vira
  `extra_<slug>_<6 hex>`. O sufixo aleatório evita que excluir e recriar "Bordado" herde em
  silêncio o status gravado nos pedidos antigos.
- **As 8 canônicas não podem ser excluídas, e a trava está no BANCO:** a policy de delete tem
  `and not canonica`. Sem ela, um DELETE direto no PostgREST com a sessão da Kalomira
  apagaria `corte` do catálogo e todos os pedidos ficariam com um setor sem nome.
- **SELECT liberado a qualquer perfil com linha em `equipe`.** Restringir aqui faria os cards
  aparecerem com a chave crua no lugar do nome — e sem erro nenhum, que é o modo de falha
  que este documento já repete: RLS que barra não dá erro, dá zero linhas.
- **O código tolera a migration não ter rodado.** `carregarEtapas` trata o erro `42P01` caindo
  na semente `ETAPAS_PADRAO`, exatamente como `carregarPrecos` trata o `42703`. Subir o
  código antes do SQL não quebra nada; a tela só não oferece "criar etapa".

#### 2. Sem SQL para a ordem — conferido, não suposto

A ordem de um pedido mora em `EntradaProgresso.ordem`, dentro do JSONB `progresso`. Isso não
precisou de migration porque `atualizar_progresso_pedido` (`009_rls_fase_b.sql`) grava a
coluna inteira **sem validar chave nem status** — conferido lendo o corpo da função, não
assumido.

#### 3. `FluxoEtapas` — um componente, duas telas

`/producao` e `/pedidos/[id]` passaram a usar o mesmo `FluxoEtapas`, em vez de cada uma ter
sua cópia do grid de setores. Arrastar (`@dnd-kit`, já no projeto por causa do Kanban) é
**otimista com rollback**: se a gravação falhar, a ordem volta e uma faixa diz com todas as
letras que não salvou. Regra 10 — este projeto já teve esse bug na tela de preços.

O arrasto tem alça própria (⠿) e distância mínima de 6px: sem isso, tocar num card no celular
ficaria ambíguo entre ciclar o status e mover a etapa.

#### 4. O efeito dominó

- **`normalizarProgresso` (`store.ts`) foi reescrita duas vezes, e a segunda é a que importa.**
  Ela iterava só as 8 canônicas e descartava o resto — com etapas `extra_*`, isso apagaria o
  trabalho do Pedro em silêncio a cada leitura. A primeira correção passou a unir as 8 fixas
  às chaves do JSONB; **a revisão do diff mostrou que essa união anulava o "Desativar" do
  catálogo**: o Pedro tirava `prensa_sublimacao` do fluxo padrão, `criarPedido` corretamente
  não a incluía, e a leitura seguinte a ressuscitava como `pendente`. No `atendimento` era
  pior — ele nasce `concluido` e voltaria `pendente`, quebrando a regra 7 sem erro nenhum.

  **A regra agora: o JSONB do pedido é a verdade sobre o fluxo daquele pedido.** A função
  converte formato e não acrescenta nem remove etapa. Único caso em que ela semeia as 8:
  progresso vazio ou nulo, que é dado corrompido e não escolha de fluxo — sem isso um pedido
  sem etapa nenhuma apareceria como 100% pronto em `resumoProgresso`.

  **Consequência para quem escrever código daqui pra frente:** não assuma que uma canônica
  existe. `progresso.acabamento?.status`, nunca `progresso.acabamento.status`.
- **`/configuracoes` não deixa desativar a última etapa ativa.** Fluxo vazio faria pedido novo
  nascer sem etapa nenhuma — e, pela conta acima, nascer "100% pronto".
- **`criarPedido` semeia do catálogo**, não de uma lista fixa: etapa ativa nova já entra nos
  pedidos seguintes.
- **Ficha A4:** o bloco de impressão montava a lista de setores à mão, com rótulos literais
  no JSX (`'Matéria Prima'`, `'Loja'`). As 6 colunas fixas são o formulário de papel da
  fábrica e continuam como estão — mas etapas `extra_*` agora entram **entre "Costura" e
  "Acabamento"**, que é onde elas cabem: acabamento/embalagem é a última etapa real, e
  "Loja" é campo manual. Sem isso, uma etapa "Bordado" simplesmente não sairia na folha,
  sem erro nenhum.
- **`ModalProntoParaEnvio`** itera as chaves do pedido e nomeia pelo catálogo. Etapa criada
  pelo Pedro nasce **desmarcada**, com ⚠️ — só silk/DTF/sublimação vêm pré-marcados.
- **`pedidoConcluido`** já iterava `Object.values(progresso)`, então `/entregas` e o botão
  "Criar cartão no Kanban" funcionaram sem mudança.
- **`/configuracoes`** ganhou a seção "Etapas de produção" — a **primeira** seção dessa tela
  que grava no banco. O catálogo de peças logo abaixo continua em `localStorage`, dívida
  conhecida e inalterada.

#### Tipos

`Pedido.progresso` passou de `ProgressoSetor` (8 chaves fixas) para `Progresso`
(`Record<string, EntradaProgresso>`).

`ProgressoSetor` continua existindo, mas **não descreve mais o progresso de um pedido**:
serve como referência do vocabulário original (semente do catálogo, rótulos de fallback).
Um pedido pode ter menos que as 8, ou mais.

Por isso, e vale repetir porque esta fase já tropeçou nisso uma vez:
**`progresso.acabamento?.status`, nunca `progresso.acabamento.status`.**

### Fase D1 — Filtros em /producao e edição de lançamento em /terceirizadas

Sessão de 28/08/2026, a partir de cinco pedidos do Pedro. Esta é a primeira das quatro
partes da Fase D, e a única **sem SQL nenhum** — por isso foi feita primeiro. As outras
(cadastro de prestadores, visibilidade no Kanban, etapas de produção por pedido) estão
especificadas em `claude/Fase-D-*` no Project.

**Conferência do estado antes de começar** (a Fase D0 do documento): C0 e C2 estão
aplicadas no código; a **C1 nunca começou** — só as migrations `010_*` foram escritas, e
não rodaram. Próxima migration livre: `014_`. E `atualizar_progresso_pedido`
(`009_rls_fase_b.sql`) **não valida status nem chaves** — só faz
`update pedidos set progresso = <parâmetro>`, o que significa que a Fase D3 (etapas por
pedido) vai poder gravar chaves e rótulos novos sem migration.

#### 1. Filtros e ordenação em /producao

A tela não tinha nenhum controle: com dezenas de pedidos abertos, achar "o que está quase
pronto" era rolagem no olho.

- **Busca** por número, cliente ou empresa — mesmo campo de `/pedidos`.
- **Recorte** por estágio: Todos · Não iniciados · Em andamento · Quase prontos (≥ 75%) ·
  Prontos. "Não iniciado" ignora `atendimento` de propósito: ele nasce concluído na criação
  do pedido, sem ninguém clicar, e contá-lo faria todo pedido novo parecer já iniciado.
- **Ordenação** com 6 opções: as 4 de data que `/pedidos` já tinha, mais "mais completos" e
  "menos completos".
- **Contador honesto** no subtítulo ("mostrando 12 de 47"), e um estado vazio com botão
  "Limpar filtros" — filtro que esconde sem dizer quanto escondeu faz a pessoa achar que o
  pedido sumiu.
- Ordem e recorte guardados em `localStorage` (`nice-filtros-producao`); **a busca não é
  guardada** de propósito — uma busca salva esconderia pedidos logo ao abrir a tela. Leitura
  e escrita em `try/catch`: sem `localStorage` a escolha vale só na sessão, não vira erro.

#### 2. Uma conta só de "% pronto"

`resumoProgresso` e `ordenarPedidos` saíram para `src/lib/helpers.ts`. `/pedidos` tinha a
própria cópia da ordenação e `/producao` a própria conta de percentual — com o filtro
"quase prontos" lendo o mesmo número que a barra desenha, duas implementações divergiriam
no dia em que alguém corrigisse só uma. É o mesmo erro que a tela de preços já custou.

#### 3. Lançamento de terceirizada editável

Valor lançado errado não tinha conserto pela tela.

- Botão **Editar** em cada linha, abrindo o mesmo modal preenchido, com todos os campos —
  incluindo dois que nem no cadastro existiam: **retorno real** e **status**.
- **Excluir** com confirmação que nomeia prestadora e valor, e diz que leva junto o
  histórico de pagamento. Flag nova `excluirTerceirizada` em `permissoes.ts`: **só gestor**.
  É a segunda divergência entre gestor e recepcionista (a primeira é aprovar "pagar na
  retirada").
- `alert()` trocado por faixa de erro na tela, usando `classificarErro` — mesmo padrão do
  Kanban e de `/tabela-precos`. Toda falha recarrega a lista do banco, para a tela nunca
  ficar mostrando o que o banco não tem (regra 10).

#### Corrigido

- **`data_retorno_previsto` vazio ia como string vazia para uma coluna `date`.** Agora vai
  como `null`, no insert e no update. Um envio sem retorno previsto podia ser recusado pelo
  banco.
- `mapTerceirizada` devolvia `dataRetornoPrevisto` nulo num campo tipado `string`.

### Fase C2 — PDF na arte, edição ampla do pedido, tabelas de preço editáveis e pagar na retirada

Sessão de 26/08/2026, a partir de quatro pedidos do Pedro. **Tem SQL:** migrations `011`
(condicional), `012` e `013`, cada uma com o arquivo de auditoria correspondente. Rodar a
auditoria primeiro, como sempre.

#### 1. Arte do pedido aceita PDF e qualquer formato de imagem

O designer manda a arte em PDF, e o seletor de arquivo era `accept="image/*"` — o PDF nem
aparecia na janela do Windows.

- **`src/lib/arquivos.ts`** (novo): tipos aceitos, teto de tamanho, e a leitura do tipo do
  arquivo a partir da própria URL. O campo continua sendo `fotos: string[]` de propósito —
  virar objeto obrigaria a migrar o JSONB de todos os pedidos antigos.
- **`src/components/MiniaturaArquivo.tsx`** (novo): imagem vira miniatura, PDF vira cartão
  com ícone e nome. Não é enfeite: `<img src="...pdf">` renderiza imagem quebrada.
- **`uploadFotoPeca`** (`src/lib/store.ts`) passa a enviar `contentType` e a guardar o nome
  original do arquivo na chave do Storage (`{uuid}-arte-frente.pdf`), sanitizado. Sem o
  nome, a miniatura de PDF só teria um uuid pra exibir.
- **Ficha A4**: usa a primeira IMAGEM da peça; peça só com PDF imprime "Arte em PDF (n
  arquivos)" em vez de um quadrado quebrado.
- **Arquivo acima de 45 MB** é barrado na tela, com mensagem em português, antes de virar
  erro cru do Storage.
- **`supabase/migrations/011_storage_pdf.sql`** — só é necessária se o bucket
  `pedido-fotos` tiver `allowed_mime_types` preenchido sem `application/pdf`. A auditoria
  diz se precisa.

#### 2. Edição do pedido alcança o pedido inteiro

O modo de edição de `/pedidos/[id]` só mexia em cliente e peças: corrigir data de entrega,
observação ou parcela obrigava a refazer o pedido.

- Seção **Dados do Pedido**: data de entrada, data de entrega, consultor, tipo, observações.
- Seção **Pagamento** (sob `verFinanceiro`): vetorização, parcelas com adicionar/remover/
  editar/marcar paga, e valor pago avulso quando não há parcelas.
- `atualizarPedido` (`src/lib/store.ts`) passa a aceitar `dataEntrada`.
- **Corrigido:** apagar a última parcela zerava `valor_total` e `valor_pago` em silêncio.
  `dados.parcelas = []` significa "não há parcelas", não "as parcelas somam zero" — a regra
  4 (parcelas são a fonte da verdade) agora exige `length > 0` também na escrita, como a
  leitura em `mapPedido` já fazia.
- Erro de gravação virou faixa vermelha na tela, no lugar do `alert()`.

#### 3. Várias tabelas de preço, com grupo e peça editáveis

A Nice trabalha com mais de uma tabela escolar: mesmas peças, valores diferentes conforme o
grupo de escolas (o PDF "TABELA 2025" traz "WF, Olga (Vermelho), WR / N.G." no cabeçalho —
é uma entre várias). E peça nova aparece no meio do atendimento.

- **`supabase/migrations/012_tabela_precos_multi.sql`**: coluna `tabela_precos.tabela`
  (backfill `'Escolar 1'`), constraint única passa de `(grupo, produto, faixa_tamanho)` para
  `(tabela, grupo, produto, faixa_tamanho)`, índice por tabela, e `pedidos.tabela_preco`
  (nullable — pedido antigo não escolheu tabela nenhuma, e inventar uma afirmaria algo que
  não aconteceu).
- **`src/lib/tabelasPreco.ts`** (novo): leitura/escrita das listas. Devolve também quais
  chaves já existem no banco, pra tela distinguir "campo esvaziado" (não mexe) de "célula
  que nunca existiu" (grava, mesmo em branco).
- **`/tabela-precos` reescrita**: a grade agora vem do BANCO, não da constante
  `GRUPOS_PRECO_ESCOLAR` — que virou só semente pro caso de o banco não responder. Seletor
  de tabela, "Nova tabela" (copia as peças da tabela aberta com preços em branco),
  "Renomear", "Novo grupo", "Nova peça" e remoção de peça/grupo. Adota o `Modal` de
  `components/kanban/` — é a primeira tela fora do Kanban a usá-lo.
- **`/novo-pedido`**: seletor "Tabela de preço deste pedido" (gravado em `tabela_preco`);
  trocar a tabela recalcula o valor unitário das peças que existem nela. O seletor de peça
  ganhou as peças com preço na tabela escolhida (agrupadas) e a opção "+ Outra peça
  (digitar)", que abre o modal com a pergunta do Pedro: **só neste pedido** (não grava nada
  — `peca.tipo` sempre foi texto livre) ou **registrar no sistema** (escolhe tabela e grupo,
  e entra em `tabela_precos`).
- **Tamanho livre**: `Tamanho` deixou de ser union fechado e virou `string`. A lista
  sugerida continua sendo o caminho normal; "Outro (digitar)" cobre baby look, EXG e
  numeração de escola, que antes viravam "Sob Medida" e sumiam da grade impressa.
  `getFaixaTamanho` cai em `P/M/G` pra tamanho que não reconhece, então digitar nunca quebra
  o cálculo.
- **Corrigido:** no modo de edição, peça criada por digitação livre sumia do `<select>` e
  virava a primeira do catálogo ao salvar.
- **Compatível com o banco antes da 012**: se a coluna `tabela` ainda não existe, a leitura
  refaz a consulta no formato antigo e joga tudo em `'Escolar 1'`. Subir o código antes de
  rodar o SQL não faz os preços sumirem do cálculo.
- **`/configuracoes` não mudou** — continua gravando o catálogo só em `localStorage`. Peça
  registrada pelo `/novo-pedido` NÃO passa por lá: ela entra na tabela de preços, que é onde
  uma peça existe de verdade pro cálculo. As duas listas convivem no seletor de peça.

#### 4. "Pagar na retirada" com aprovação do gestor

A regra 1 continua valendo — pedido não vai pra produção sem pagamento. O que muda é que a
exceção pra cliente fiel agora tem um lugar próprio, em vez de alguém lançar um pagamento
que não aconteceu pra destravar a tela.

- **`supabase/migrations/013_excecao_pagamento.sql`**: coluna `pedidos.excecao_pagamento`
  (jsonb, nullable) + **trigger** `pedidos_excecao_pagamento_guard`.
- **`src/lib/excecaoPagamento.ts`** (novo): toda a decisão de "pode ir pra produção?" num
  lugar só. Duas portas, nunca mais que isso — pagamento registrado OU liberação aprovada.
  Solicitação pendente não abre nada.
- **Fluxo:** gestor libera direto (nasce `aprovada`); recepcionista solicita (nasce
  `pendente`) e o pedido segue barrado até o gestor decidir. Motivo é obrigatório e fica
  gravado, junto de quem pediu, quem decidiu e quando.
- **Notificação do gestor:** cartão no `/dashboard` listando os pedidos parados esperando
  decisão dele. Sem push nem e-mail — a lista aparece onde ele já entra todo dia.
- **`permissoes.ts`:** `recepcionista` deixou de ser o MESMO objeto que `gestor`. As duas
  flags novas são `solicitarExcecaoPagamento` (ambos) e `aprovarExcecaoPagamento` (só
  gestor). É a única divergência entre os dois perfis hoje.

### Segurança

- **A aprovação vale no banco, não só na tela.** RLS é por linha e não por coluna, e
  gestor/recepcionista já têm UPDATE liberado em `pedidos` — não há policy que diga "pode
  alterar tudo menos este campo". O trigger `validar_excecao_pagamento()` (security definer,
  consulta `meu_perfil()`) recusa gravar `status` `aprovada`/`recusada` vindo de perfil que
  não seja gestor. Mesmo raciocínio que levou a 009 a criar `atualizar_progresso_pedido`.
  Diferente de `verFinanceiro`, que continua sendo só interface.
- O trigger deixa passar quando `meu_perfil()` é nulo — o SQL Editor do Supabase não tem
  `auth.uid()`. É deliberado: a trava é para o aplicativo, não para o dono do banco.
- Nada muda no bucket `pedido-fotos`: continua público por URL, como as fotos já eram. A
  011 só amplia os tipos de arquivo aceitos.

#### Execução (27/08/2026)

Handoff recriado na máquina principal (pasta conectada), build confirmado (`tsc --noEmit` e
`npm run build` limpos), 4 testes manuais feitos pelo Felipe direto em `npm run dev` —
conectado no banco de produção de propósito, com cuidado (peça em pedido não salvo, teste de
parcela em pedido já entregue, `/tabela-precos` só de leitura) — e as 3 migrations rodadas
pelo Pedro no SQL Editor, auditoria antes de cada uma:

- **011 não foi necessária.** A auditoria mostrou `allowed_mime_types = NULL` no bucket
  `pedido-fotos` — ele já aceita qualquer tipo de arquivo, PDF incluso. Bateu com o teste 1
  (upload de PDF) ter funcionado de primeira, sem precisar de migration nenhuma.
- **012 tinha um bug real**, encontrado só na execução: o bloco que procura a constraint
  antiga por colunas comparava `array_agg(a.attname order by a.attname)` (tipo `name[]`,
  do catálogo do Postgres) direto com `array['faixa_tamanho', 'grupo', 'produto']` (que o
  Postgres lê como `text[]`) — erro `42883: operator does not exist: name[] = text[]`. Como
  o script roda como uma transação implícita (sem `BEGIN`/`COMMIT` explícito, é assim que o
  SQL Editor manda um bloco com várias instruções), o erro no meio desfez tudo — conferido
  antes de seguir. Corrigido casteando pra `a.attname::text` nos dois `array_agg` do bloco
  `do $$ ... $$`, e a versão corrigida é a que está em
  `supabase/migrations/012_tabela_precos_multi.sql` neste repo. Depois da correção, rodou
  limpo: `tabela_precos` com as 142 linhas existentes viradas `'Escolar 1'`, constraint nova
  `tabela_precos_tabela_grupo_produto_faixa_key` com as 4 colunas, `pedidos.tabela_preco`
  criada.
- **013 rodou de primeira**, sem ajuste — coluna `excecao_pagamento` e trigger
  `pedidos_excecao_pagamento_guard` confirmados. Reteste do "Pagar na retirada" pelo Pedro
  (gestor) depois da migration: liberação gravou como `aprovada`, como esperado.
- **Tabela de equipe conferida nesta sessão** (`select nome, perfil from equipe`): além de
  Pedro Benedetti (gestor) e Kalomira (recepcionista), já estão cadastrados Kezia, Regina e
  Vera (costureira), Alex (estamparia_serigrafia) e Davi Luiz (estamparia_sublimacao).
  Acabamento, designer e corte continuam sem pessoa.

Commit e push ainda pendentes de conferência do Pedro no código, antes de subir.

### Fase C0 — setor "não se aplica" e ordenação em /pedidos

Sessão de 21/08/2026, a partir de `docs/fase-c0.md` (testes do Pedro em produção). Sem SQL
— confirmado no passo 2 (seção 7 do documento): `atualizar_progresso_pedido`
(`supabase/migrations/009_rls_fase_b.sql`) grava `progresso` sem validar os valores de
status, então o quarto estado entra pelo mesmo caminho JSONB sem schema de sempre.
Commitado, conferido pelo Felipe e enviado — deploy confirmado **Ready** na Vercel em
21/08/2026 (`nice-confecoes.vercel.app`). Teste em produção com pedido real (seção 8 da
spec) fica para o Pedro, no próximo uso.

- **`StatusSetor` ganha `nao_se_aplica`** (`src/types/index.ts`). Cobre pedido que nunca
  passa por algum setor — ex.: camiseta lisa não passa por `estamparia_silk`/`prensa_dtf`.
- **Modal "Pronto para envio?"** (`src/components/producao/ModalProntoParaEnvio.tsx`,
  componente novo e compartilhado): abre ao concluir Acabamento/Embalagem quando sobra
  setor pendente/em andamento, em `/producao` e no card "Progresso por Setor" de
  `/pedidos/[id]`. A gravação de `acabamento: concluido` acontece **antes** do modal abrir
  e nunca é desfeita por ele — só "Pular"/fechar/falha na segunda gravação. Pré-marca
  `estamparia_silk`/`prensa_dtf`/`prensa_sublimacao`; deixa `compra`/`corte`/`costura`
  desmarcados com aviso. Botão principal muda de texto ("Liberar para envio" vs "Salvar")
  conforme sobra setor pendente.
- **"Segunda porta" do modal, nas duas telas onde se clica em setor.** Link/botão "Pronto
  para envio?" pra reabrir o modal depois de "Pular", sem precisar ciclar o acabamento três
  vezes: em `/pedidos/[id]` (card "Progresso por Setor", atrás de `permissoes.editarPedido`)
  e em `/producao` (card do pedido, sem gate de permissão próprio — quem já clica nos
  setores daquela tela clica nesse botão também). A primeira versão só cobria
  `/pedidos/[id]`, que é justamente a tela que o chão de fábrica do acabamento não usa —
  corrigido antes do push a partir do apontamento do Felipe. `setoresPendentesEnvio()`
  extraída em `/producao/page.tsx` pra não duplicar o cálculo entre `ciclarSetor` e o botão.
- **`pedidoConcluido`** (`src/lib/kanban-ui.ts`) passa a aceitar `concluido` OU
  `nao_se_aplica` nos 8 setores — é o ponto único que libera `/entregas` e o botão "Criar
  cartão no Kanban" em `/pedidos/[id]`.
- **Percentual de progresso em `/producao`**: setor `nao_se_aplica` sai do numerador e do
  denominador. Denominador zero (hipotético) cai em 100%, não `NaN%`.
- **`normalizarProgresso`** (`src/lib/store.ts`) fica permissiva com status desconhecido —
  vira `pendente`, nunca `undefined`.
- **Ficha A4 de impressão** (`/pedidos/[id]`): setor não aplicável imprime "—"; a linha
  combinada de Personalização (silk/DTF/sublimação) só vira "—" quando os três não se
  aplicam — bastando um concluído, a linha mostra concluído.
- **Renomeado "Acabamento" → "Acabamento/Embalagem"** — só rótulo (`SETOR_LABELS` em
  `src/lib/helpers.ts`, `PERFIL_LABEL` em `src/lib/permissoes.ts`). A chave `acabamento`
  não muda em nenhum lugar (JSONB do banco, CHECK de `equipe`, tipos).
- **Seletor de ordenação em `/pedidos`**: Mais recentes/Mais antigos (por `dataEntrada`),
  Entrega mais próxima/distante (por `dataEntrega`). Ordena no cliente, depois de busca e
  filtro; pedido sem `dataEntrega` sempre vai pro fim. Escolha guardada em `localStorage`
  (`nice-ordem-pedidos`), padrão "Mais recentes primeiro".

### Fase C1 (docs) — spec revisada e migrations 010 regeradas, sem execução

Limpeza fora do escopo da C0, feita na mesma sessão de 21/08/2026 a pedido do Felipe:
`docs/fase-c.md` e as três migrations de observações de produção estavam **untracked** na
pasta, numa versão anterior à revisão de 21/08 que acrescentou a urgência direcionada
(coluna `tipo`, `destinatario_perfil`, tabela `observacoes_ciencia`, funções
`marcar_ciente`/`marcar_resolvida`) — a versão antiga não tinha nada disso e ainda tinha
uma policy `observacoes_update`, que contradiz a regra de registro imutável do documento.
Regeradas as três (`010_observacoes_producao_auditoria.sql`, `010_observacoes_producao.sql`,
`010_observacoes_producao_conferencia.sql`) copiando o SQL de `docs/fase-c.md` literalmente
e versionadas, pra não se perder entre os dois PCs. **Nada foi executado no Supabase** —
Fase C1 ainda não começou.

### Ícone placeholder trocado pela marca N (login e sidebar)

- Trocado o ícone placeholder da tela de login (`Scissors` do lucide-react, genérico) pela
  marca real da Nice: o "N" cursivo extraído da logo oficial
  (`LOGO_NICE_CONFECCOES.pdf`), agora em `src/components/LogoNiceN.tsx` (SVG com
  `fill="currentColor"`, herda a cor do texto) e usado em `src/app/login/LoginForm.tsx`.
- Ajustado o tamanho do `LogoNiceN` no badge do login de `w-8 h-6` para `w-12 h-11` — o N
  estava pequeno demais dentro do quadrado verde de `w-14 h-14`.
- Trocado também o mesmo ícone `Scissors` na sidebar (`src/components/layout/Sidebar.tsx`)
  pelo `LogoNiceN`, nos dois badges (desktop `w-9 h-9` → ícone `w-8 h-7`; topbar mobile
  `w-8 h-8` → ícone `w-7 h-6`), mantendo a proporção ~1.12:1 do SVG. Import do `Scissors`
  removido do arquivo por não ser mais usado.

### Fase B — RLS em pedidos/clientes/terceirizadas/tabela_precos

Sessão de 17–18/08/2026, no PC principal. Código preparado em 17/08, commit/push/deploy e
execução da migration em 18/08. Ver `CLAUDE.md`, seção "Fase B", para o histórico completo.

- **`src/lib/store.ts` migrado do client anônimo pro autenticado** (`criarClienteBrowser()`),
  função por função — mesmo padrão de `src/lib/kanban.ts`. Único ponto que continua no client
  anônimo é `uploadFotoPeca` (Storage de `pedido-fotos`), que não entrou nesta fase.
- **`atualizarPedido` ganhou um desvio pra updates só de `progresso`**: em vez de `UPDATE`
  direto (que RLS vai bloquear pra quem não é gestor/recepcionista), chama a função de banco
  `atualizar_progresso_pedido` via `.rpc()`. Os dois call sites que batem nesse caso (clique de
  setor em `/producao` e em `/pedidos/[id]`) não mudaram de assinatura — a rota é decidida
  olhando as chaves do payload.
- **`src/app/tabela-precos/page.tsx`** trocou `import { supabase }` por
  `criarClienteBrowser()` local, dentro de `carregar()` e `salvar()`.
- **`supabase/migrations/009_rls_fase_b.sql`** (EXECUTADO pelo dono em 18/08/2026) — liga RLS
  em `pedidos`, `clientes`, `terceirizadas` e `tabela_precos`, seguindo o padrão de
  `007_kanban.sql` (policies via `meu_perfil()`). Decisões registradas nos comentários do
  arquivo e em `CLAUDE.md`: SELECT de `pedidos`/`clientes` liberado pra qualquer perfil com
  linha em `equipe` (evita quebrar o join de nome do cliente pros perfis de produção); escrita
  restrita a gestor/recepcionista nas quatro tabelas; e uma função `security definer`
  (`atualizar_progresso_pedido`) que deixa os 8 perfis gravarem só a coluna `progresso`,
  contornando a falta de RLS por coluna no Postgres.
- **`supabase/migrations/009_rls_fase_b_auditoria.sql`** (NOVO, só leitura, executado antes da
  migration) — checklist de SELECTs: confirma RLS, `meu_perfil()`, `equipe` e conta linhas
  "antes". Foi essa auditoria que pegou o problema abaixo antes de qualquer coisa quebrar.
- **Achado real da auditoria, corrigido antes de executar:** `tabela_precos` já estava com
  RLS ligado (diferente das outras três) com 4 policies provisórias liberando só o papel
  `anon` — criadas fora deste repo, direto no painel do Supabase. Nenhuma valia pro papel
  `authenticated`. `009_rls_fase_b.sql` foi corrigido pra dar `drop policy` nelas antes de
  criar `tabela_precos_admin`. Sem essa correção, a troca de `/tabela-precos` pro client
  autenticado teria ficado bloqueada por RLS — e ficou mesmo, por um instante: o deploy subiu
  antes da migration rodar, e nesse intervalo a leitura da tela **parecia** funcionar (o
  fallback de `localStorage` mascarou o bloqueio), só a tentativa de salvar expôs o erro
  ("Sem permissão para gravar"). Ver `CLAUDE.md` pro relato completo.
- **Efeito colateral do teste de gravação, corrigido na hora:** um preço de teste (Camiseta M
  Curta, faixa 0-02, `26,40` → `27`) foi salvo de verdade no banco no meio do processo de
  diagnóstico, porque o campo continuou com o valor de teste entre a tentativa bloqueada e a
  migration rodar. Revertido e confirmado salvo de volta em `26,40` antes de fechar a sessão.
- **Mascaramento de coluna financeira (`verFinanceiro` no banco) ficou de fora desta fase**,
  de propósito — permanece controle só de interface, como já era. Decisão registrada em
  `CLAUDE.md` como candidata a uma Fase B2 separada.
- Verificado com `npx tsc --noEmit` limpo (projeto inteiro) antes do commit.
- **Testado depois da migration:** `/tabela-precos` lendo e salvando de verdade (não mais
  fallback), `/pedidos` carregando pro gestor, clique de setor em `/producao` gravando pela
  função nova, e um perfil de chão de fábrica confirmado sem regressão em `/pedidos` e
  `/producao`.

### Módulo de Entregas e unificação da tabela de preços

Sessão de 17/08/2026, no PC principal (`A:\Projetos SAAS\nice-confeccoes`).

- **Módulo de Entregas** (`/entregas`, `src/app/entregas/page.tsx`) — fila de pedidos com os
  8 setores de produção concluídos e status ainda não `entregue`/`cancelado`, com botão
  "Marcar como entregue" (grava `status: 'entregue'` via `atualizarPedido`, já existente em
  `store.ts` — nenhuma tabela ou coluna nova).
  - Reaproveita `pedidoConcluido` e `badgePrazo` (`src/lib/kanban-ui.ts`) em vez de
    recalcular: mesmo gatilho que já libera "Criar cartão no Kanban" em `/pedidos/[id]`, e
    mesmo badge de urgência de prazo que o Kanban já usa.
  - Acesso só de gestor/recepcionista — mesma regra de quem já pode mudar status de pedido
    (`editarPedido`). Rota fora de `LEITURA_PRODUCAO.rotas` (`src/lib/permissoes.ts`), então
    os seis perfis de chão de fábrica não veem "Entregas" no menu nem conseguem abrir a URL
    direto (middleware já bloqueia).
  - Lista só pendentes, de propósito: pedido marcado sai da fila. Histórico de entregues
    continua em `/pedidos`, filtrando por status "Entregue" — sem tela nova pra isso.

### Corrigido
- **`/tabela-precos` nunca mostrou nem gravou os preços reais do banco.** Causa raiz da
  dívida técnica registrada nesta seção desde a sessão anterior: a tela tinha seu próprio
  array (`DADOS_PADRAO`), com nomes de peça e de grupo diferentes dos gravados por
  `supabase/migrations/006_povoar_tabela_precos.sql` — que usa os nomes de `CATALOGO`
  (`src/lib/helpers.ts`), os mesmos que o cálculo automático de `/novo-pedido` já lia
  corretamente. Resultado prático: a grade sempre exibiu valores hardcoded (que só por
  coincidência começaram iguais aos oficiais), e salvar um preço pela tela gravava linhas
  paralelas que o cálculo automático nunca lia — as 142 linhas reais ficavam intocadas.
  - Extraído `src/lib/precosEscolar.ts`: fonte única dos nomes de grupo/produto e dos preços
    padrão da categoria Escolar, com os mesmos nomes gravados no banco. `/tabela-precos`
    passa a consumir esse módulo em vez de `DADOS_PADRAO`, que foi removido.
  - De quebra, corrigida uma colisão de nomes dentro do próprio `DADOS_PADRAO`: `'Blusa'`
    era reusado para Helança, Moletom e Tactel (três preços diferentes), e se essas linhas
    algum dia fossem lidas de volta pelo `/novo-pedido`, uma sobrescreveria a outra em
    silêncio. Os nomes completos do `CATALOGO` (`'Blusa Helança'`, `'Blusa Moletom'`,
    `'Blusa Tactel'`) são únicos por construção.
  - Confirmado que **Empresarial nunca teve preço cadastrado** — nem no banco, nem no PDF de
    referência do projeto (que apesar do nome "Escolar e empresarial" só tem dados de
    Escolar). Não é regressão desta sessão; fica registrado pra quando os valores forem
    definidos. O aviso da tela foi corrigido pra não insinuar que só falta
    Esportivo/Acessórios.
  - **Zero SQL, zero mudança nos dados.** As 142 linhas gravadas pela migration 006
    continuam exatamente como estão — só o código de `/tabela-precos` mudou.
  - Verificado com `npx tsc --noEmit` limpo (projeto inteiro) antes de devolver os arquivos.

### Kanban, tema claro/escuro, controle financeiro por perfil e rastro de autoria

Branch `feat/kanban-e-tema-escuro`, mesclada em `main` depois de teste visual do dono como
gestor e como perfil de chão de fábrica (Alex, estamparia_serigrafia).

- **Kanban de quadros livres** (`/quadros` e `/quadros/[id]`) — módulo novo, separado da
  `/producao`. Quadros → listas → cartões, no espírito do Trello.
  - `/quadros`: grid de quadros com contagem de listas e cartões; criar, renomear, arquivar
    e excluir (só gestor/recepcionista). Estado vazio com CTA.
  - `/quadros/[id]`: listas lado a lado com rolagem horizontal, título editável inline,
    contador, cor de destaque e "Adicionar cartão" no rodapé. Cartão mostra título, trecho da
    descrição, badge de prazo com destaque por urgência (atrasado vermelho, ≤3 dias laranja,
    ≤7 dias amarelo) e etiqueta com cadeado quando `perfis_visiveis` não é nulo. Clicar abre
    um painel com título, descrição, prazo, perfis visíveis e vínculo com um pedido.
  - **Drag-and-drop** com `@dnd-kit`: cartão entre listas e dentro da lista, e listas entre
    si (pelo punho no cabeçalho). Otimista com **rollback**: gravação que falha desfaz o
    movimento na tela e mostra um banner explícito — o projeto já teve o bug de "salvou na
    tela, não salvou no banco" na tela de preços, e não se repete aqui.
  - **Camada de acesso própria** (`src/lib/kanban.ts`), usando o client **autenticado** do
    `@supabase/ssr`. As tabelas do Kanban têm RLS baseada em `auth.uid()`; com o client
    anônimo do `store.ts` as queries voltariam **zero linhas em silêncio**. Os dois clients
    agora convivem — documentado no `CLAUDE.md`, e a Fase B (RLS nas tabelas antigas) segue
    pendente.
  - **5 perfis novos** em `src/lib/permissoes.ts` (`designer`, `corte`,
    `estamparia_serigrafia`, `estamparia_sublimacao`, `acabamento`), somando 8. Os seis
    perfis de produção compartilham um único objeto `LEITURA_PRODUCAO` — mesmo acesso da
    costureira, mais leitura de `/quadros`. Novo campo de permissão `editarKanban`,
    exclusivo de gestor e recepcionista.
  - **Exportar pedido concluído para cartão**
    (`src/components/kanban/CriarCartaoDoPedido.tsx`). Em `/pedidos/[id]`, com os 8 setores
    concluídos, aparece "Criar cartão no Kanban": seletor de quadro e lista, com título,
    descrição e prazo pré-preenchidos a partir do pedido e totalmente editáveis. Grava
    `pedido_id`, e o cartão passa a mostrar link de volta. É **opcional e sugerido, nunca
    automático**.
  - `src/lib/erros.ts` — `classificarErro`, extraída de `/tabela-precos` (que passa a
    importá-la em vez de manter a cópia local; mensagens idênticas), agora compartilhada.
  - `src/components/kanban/Modal.tsx` — primeiro modal reutilizável do projeto, com
    fechamento por Esc e por clique no fundo.
  - Item "Quadros" na sidebar, depois de Produção.
  - `supabase/migrations/007_kanban.sql`: **registro histórico** do SQL executado
    manualmente pelo dono — `public.meu_perfil()`, as tabelas `quadros`/`listas`/`cards`
    com RLS e policies, e a expansão do CHECK de `equipe` para 8 perfis. Reconstruído a
    partir da descrição, não exportado do banco.
  - `supabase/migrations/008_kanban_updated_at.sql`: registro histórico da coluna
    `updated_at` em `quadros`, `listas` e `cards` — faltava em `listas`, e mudar a cor de
    uma lista falhava com `PGRST204`. `quadros` e `cards` entraram junto por terem o mesmo
    risco (renomear quadro e **arrastar cartão** dependem do mesmo campo).

- **Tema claro/escuro em todo o sistema**, alternável pelo usuário.
  - Fonte única em variáveis CSS (`:root` e `.dark` em `src/app/globals.css`) para superfície,
    texto, borda e marca. As classes utilitárias (`.card`, `.btn-*`, `.input`, `.label`)
    consomem as variáveis, e as telas usam cores **semânticas** (`bg-superficie`,
    `text-conteudo`, `text-suave`, `text-fraco`, `text-titulo`, `border-borda`,
    `text-marca-texto`…). Nenhum `dark:` espalhado pelas telas.
  - `darkMode: 'class'` no `tailwind.config.ts`; a classe `dark` no `<html>` é a única chave.
  - `src/components/TemaProvider.tsx` + `src/components/BotaoTema.tsx` (sol/lua na sidebar, no
    topbar mobile e no `/login`, que não tem nem sidebar nem topbar).
  - Escolha persistida em `localStorage` (`nice-tema`); sem escolha, segue
    `prefers-color-scheme`; escolha explícita sempre vence. Enquanto não há escolha, o app
    acompanha o sistema mudando de dia/noite.
  - Script inline no `<head>` aplica o tema **antes da primeira pintura** — sem flash.
  - A paleta de status (`red`/`orange`/`yellow`/`green`/`blue`/`purple`/`amber`) também virou
    variável, e a escala inverte de papel no escuro: `50–300` viram fundo escuro, `400–900`
    viram texto claro. `bg-red-100 text-red-700` continua legível nos dois temas sem edição.
  - `.btn-perigo` para ação destrutiva, já que `bg-red-600` deixou de servir como fundo sólido
    para texto branco no tema escuro.
  - **Impressão continua clara**: o bloco `@media print` redefine as variáveis para os valores
    claros e força fundo branco, mesmo com o tema escuro ativo.
  - **`src/lib` estava fora dos `content` do Tailwind desde o primeiro commit.** O Tailwind
    só gera a classe que enxerga no código, e `STATUS_CONFIG`/`COMPLEXIDADE_CONFIG`
    (`helpers.ts`) e `badgePrazo`/`CORES_LISTA` (`kanban-ui.ts`) montam classe por string.
    Achado ao testar o tema: as tarjas "Aprovado" (`bg-blue-100`) e "Entregue"
    (`bg-green-100`) saíam **sem fundo nenhum** em produção, os badges de prazo e
    complexidade também, e a cor âmbar de lista do Kanban não aparecia.
  - **Contraste de texto abaixo de WCAG AA no tema claro.** `--texto-fraco` era o antigo
    `gray-400`, com 2.54:1 sobre branco, em ~100 rótulos e legendas; e os badges de status
    usavam o tom `-600` sobre fundo `-100` (P4 ficava em 3.11:1). Ambos ajustados um tom, nos
    dois temas. Mínimo agora: 6.03:1 no escuro, 4.5:1 no claro.

- **Bloqueio de dados financeiros por perfil.** Os seis perfis de chão de fábrica viam a
  seção "Pagamentos" completa em `/pedidos/[id]` — parcelas, total, pago — apesar de já não
  terem acesso a `/dashboard`, `/relatorios` e `/tabela-precos`. Novo campo
  `verFinanceiro` em `src/lib/permissoes.ts` (`true` só para gestor/recepcionista) fecha
  **quatro** pontos, não um: a seção "Pagamentos" inteira (não só os valores — quantas
  parcelas existem e quais estão pagas também é dado financeiro), o bloco
  Total/Pago/Restante no card "Informações" quando o pedido não tem parcelas, o valor da
  Vetorização, e a página final de resumo/pagamento da ficha A4 de impressão.
  - Verificado na tela, não só por leitura de código: logado como Alex
    (estamparia_serigrafia), nenhuma ocorrência de `R$` no **DOM inteiro** dos 7 pedidos
    reais do banco (checado no HTML cru, não só no texto visível), e a página financeira
    não existe no DOM da impressão. Logado como gestor, tudo continua aparecendo normalmente.
  - **Limitação conhecida, registrada no `CLAUDE.md`**: o controle é de interface, não de
    banco. `getPedidoById` faz `select('*')`, então `valor_total`/`valor_pago`/`parcelas`
    continuam trafegando para o navegador de qualquer perfil — dá para ler pela aba Network
    do DevTools, ou direto da API do Supabase com a anon key, já que `pedidos` segue sem
    RLS. Decisão consciente do dono: fica como parte da Fase B já conhecida, sem correção
    nesta branch.

- **Autoria por setor em `/producao`.** Cada setor de `pedidos.progresso` passa a guardar
  quem fez a última mudança e quando — `{ status, atualizadoPor?, atualizadoEm? }` em vez de
  só o status. Gravado a partir de `useMembro().nome` no momento do clique, em `/producao` e
  no card "Progresso por Setor" de `/pedidos/[id]`. Aparece como texto pequeno sob o setor
  ("Vera, 14/08 21:47"); setor nunca tocado, ou pedido gravado antes desta mudança, não
  mostra nada — sem inventar autor. **Sem migration**: `progresso` é JSONB sem schema, os
  dois formatos convivem no banco, e `normalizarProgresso` (`src/lib/store.ts`) converte
  ambos na leitura. O mecanismo de clique (pendente → em_andamento → concluído) e quem pode
  clicar em cada tela não mudaram — cada setor sempre foi independente, sem ordem
  sequencial entre eles, confirmado no histórico desde a v1.

### Adicionado (sessões anteriores)
- `CLAUDE.md` na raiz: contexto permanente do projeto — stack, identidade visual, módulos,
  modelo de dados, regras de negócio, convenções de trabalho e estado de segurança.
- `CHANGELOG.md` (este arquivo).
- `supabase/migrations/005_tabela_precos_unique.sql`: registro histórico da constraint
  `unique (grupo, produto, faixa_tamanho)` em `tabela_precos`, aplicada manualmente no banco.
  Bloco `do $$` idempotente que verifica pelas colunas, não pelo nome.
- `supabase/migrations/006_povoar_tabela_precos.sql`: povoamento da `tabela_precos` com a
  tabela de preços oficial vigente (2025) — 142 linhas, executado manualmente no Supabase
  SQL Editor. `produto` usa os nomes exatos do `CATALOGO` (`src/lib/helpers.ts`) e
  `faixa_tamanho` as strings que o código gera (`0-02`…`P/M/G`, `GG`), não a grafia da
  imagem original. A linha oficial "Manga Curta/Regata" virou duas (`Camiseta M Curta` e
  `Regata`, mesmo preço); "Bailarina" e "Legging" viraram uma (`Bailarina/Legging`); as
  Jardineiras não têm linha `GG`. Re-executável via `on conflict do update`.

- **Autenticação (Fase A).** Login por usuário e senha com Supabase Auth + `@supabase/ssr`
  (sessão em cookies), cobrindo:
  - `/login` — usuário curto sem `@`; o e-mail é montado como `usuario@niceconfec.app`.
    Erro sempre genérico ("usuário ou senha incorretos"), sem expor detalhe do Supabase.
  - `src/middleware.ts` — exige sessão em tudo que não seja `/login`, valida com `getUser()`
    e aplica a matriz de permissões por URL. `/api/keep-alive` fica fora do matcher para o
    cron da Vercel continuar funcionando sem sessão.
  - `src/lib/permissoes.ts` — **fonte única** das regras de perfil (`gestor`,
    `recepcionista`, `costureira`), consumida por middleware, sidebar e telas.
  - `src/components/AuthProvider.tsx` — contexto com o membro logado, resolvido no servidor
    pelo layout raiz (sem flash de carregamento). `useMembro()` devolve
    `{ membro, permissoes, sair }`.
  - `/perfil` — troca da própria senha, aberta a todos os perfis.
  - Botão "Sair" na sidebar.
- **Perfil costureira**: leitura em `/pedidos` e `/pedidos/[id]` (sem botões de criar, editar
  ou excluir), leitura e escrita em `/producao`, e bloqueio das demais rotas com redirect
  para `/producao`. Gestor e recepcionista seguem com acesso total, sem mudança.

### Alterado
- **"Pedro"/"Administrador" deixaram de ser hardcoded.** Nome e perfil na sidebar e o
  consultor responsável em `/novo-pedido` passam a vir do usuário autenticado
  (`src/components/layout/Sidebar.tsx`, `src/app/novo-pedido/page.tsx`).
- **Tabela de preços — gravação reescrita** (`src/app/tabela-precos/page.tsx`). O salvar
  usava `.delete().not('grupo','is',null)` seguido de `insert` em lote, ou seja, apagava a
  tabela inteira antes de reinserir; falha no meio deixava a tabela vazia. Agora usa
  `upsert` com `onConflict: 'grupo,produto,faixa_tamanho'`.
- Preço deixado em branco não grava nada: a linha é pulada (sem `insert` e sem `delete`), o
  valor que já está no banco é mantido e o usuário é avisado de quais linhas ficaram de
  fora, sem bloquear o salvamento das demais. Antes, campo vazio gravava `0` — que virava
  um preço real de R$ 0,00.
- Mensagens de erro do salvar diferenciam falha de rede (laranja) de erro de
  permissão/RLS, constraint ausente (`42P10`) e validação (`22xxx`/`23xxx`) (vermelho).
  Toda falha diz explicitamente que as alterações ficaram só no navegador e **não** no banco.

### Corrigido
- **O cálculo automático de preço por peça nunca funcionou** (`src/app/novo-pedido/page.tsx`).
  O `select` pedia a coluna `preco_unitario`, que não existe em `tabela_precos` — o nome real
  é `valor`. O PostgREST devolvia `42703`, `data` vinha `null` e o guard `if (data)` engolia
  o erro em silêncio, então todo pedido caía no `PRECO_FALLBACK` fixo por complexidade.
- **Preços deslocados uma linha na grade** (`src/app/tabela-precos/page.tsx`). No grupo
  `CAMISETA/REGATA`, `Regata` exibia o preço de Manga Longa, `Manga Longa` o de Camiseta
  Algodão, `Camiseta Algodão` o de Jardineira Curta e `Jardineira Curta` o de Jardineira
  Longa — que por sua vez não aparecia na tela. Realinhado com a tabela oficial 2025.
  Impacto: `Camiseta Algodão` era exibida a R$ 48,40 quando o correto é R$ 29,80.

### Segurança
- **O acesso à aplicação passou a exigir login.** Antes, qualquer pessoa com a URL abria o
  sistema inteiro.
- **RLS continua desabilitado** em `pedidos`, `clientes`, `terceirizadas` e `tabela_precos`,
  e o `store.ts` continua gravando com a anon key exposta no bundle. **O login protege a
  aplicação, não o banco**: quem extrair a anon key ainda lê e escreve em qualquer tabela
  pela API do Supabase, sem passar pelo login. Fechar o RLS é a Fase B e **não foi feita**.
- Removida a operação de `DELETE` em massa em `tabela_precos` disparada do browser com a
  anon key. A tela de preços não emite mais nenhum `DELETE`.

---

## [2026-07-22]

### Adicionado
- Endpoint `GET /api/keep-alive` e cron diário às 06:00 UTC em `vercel.json`, para evitar a
  pausa automática do projeto Supabase por inatividade (plano free pausa após 7 dias). (`d4ec7b3`)

---

## [2026-06-30]

### Adicionado
- Campo **responsável** no cadastro de cliente.
- Campos **endereço** e **CNPJ/CPF** (`documento`) no cliente.
- **Fotos por peça**, com upload para o bucket `pedido-fotos` e lightbox
  (`src/components/FotoUpload.tsx`).

### Alterado
- Edição ampla do pedido na tela de detalhe: passou a permitir alterar praticamente todos os
  campos, não só o status. (`e157baa`, merge `1d87f67`)

---

## [2026-06-22]

### Adicionado
- Imagem por peça e controle de **vetorização** no pedido (`necessaria` / `valor`). (`e6223c2`)

### Alterado
- Layout de impressão do pedido reescrito para saída A4 profissional, com bloco dedicado
  `print:block` e regras `@page` em `globals.css`. (`05c8809`)

---

## [2026-06-21]

### Adicionado
- **Tabela de preços** Escolar/Empresarial (tabela `tabela_precos` + tela `/tabela-precos`) e
  catálogo de peças configurável em `/configuracoes`. (`032ff07`)
- Cálculo automático do valor da peça a partir da tabela de preços. (`ec04459`)
- Valor unitário editável por peça, com subtotal automático. (`04fbc19`)
- Upload de imagem e campo de vetorização no pedido. (`b1bbfe4`)
- Campo **consultor responsável** no pedido. (`683b8db`)
- Pagamentos flexíveis por parcelas e tamanhos infantis (01 a 14). (`6a43bd5`)

### Corrigido
- Catálogo escolar completado com todos os itens da tabela de preços. (`6d47354`)
- Query de clientes no Supabase. (`ab859ba`)
- Erro ao salvar pedido. (`fcdc629`)

---

## [2026-06-19]

### Alterado
- **Persistência migrada de `localStorage` para Supabase.** Passou a ser a mudança estrutural
  do projeto: `src/lib/store.ts` virou a única camada de acesso a dados. (`4ea1df3`)

### Adicionado
- Módulo de **clientes** com histórico de pedidos e autocomplete no novo pedido. (`5fa4696`)

---

## [2026-06-18]

### Adicionado
- Versão inicial do sistema: dashboard, pedidos, novo pedido, produção, terceirizadas e
  relatórios. (`9528efa`)

### Alterado
- Sidebar tornada responsiva: topbar + drawer no mobile, sidebar fixa a partir de `md:`. (`302f895`)

---

## Anterior ao changelog

Itens sem data confiável, verdadeiros desde o início do projeto.

### Segurança
- O aplicativo **nasceu sem autenticação** e assim permanece: não há `supabase.auth`,
  `middleware.ts` nem rota de login.
- **RLS desabilitado em todas as tabelas** por migration explícita
  (`supabase/migrations/001_initial.sql`, `002_tabela_precos.sql`). Não é regressão — é o
  estado original, conhecido e pendente de correção.
- Todo o acesso ao banco usa a **anon key** exposta no bundle via `NEXT_PUBLIC_*`. Não existe
  `SUPABASE_SERVICE_ROLE_KEY` no projeto.
- Fotos de peças são servidas por **URL pública** do Storage.
- Há `DELETE` disparado do browser em `pedidos` e em `tabela_precos` (este último apaga a
  tabela inteira a cada gravação de preços).

Detalhes e evidências com arquivo:linha em `CLAUDE.md`, seção "Estado de segurança atual".
