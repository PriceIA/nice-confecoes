import type { Metadata } from 'next'
import PedidoUniformes from './PedidoUniformes'

// Rota ABERTA (ver ROTAS_ABERTAS em src/lib/permissoes.ts): o cliente da escola
// entra sem login. Nada aqui lê ou grava o banco — o pedido sai como mensagem
// de WhatsApp pronta.
export const metadata: Metadata = {
  title: 'Uniformes escolares · Nice Confecções',
  description: 'Escolha a escola, monte o pedido do uniforme e envie pelo WhatsApp da Nice Confecções.',
}

export default function Page() {
  return <PedidoUniformes />
}
