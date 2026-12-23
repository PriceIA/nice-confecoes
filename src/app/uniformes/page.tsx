import type { Metadata } from 'next'
import PedidoUniformes from './PedidoUniformes'

// Rota ABERTA (ver ROTAS_ABERTAS em src/lib/permissoes.ts): o cliente da escola
// entra sem login. Nada aqui lê ou grava o banco — o pedido sai como mensagem
// de WhatsApp pronta.
const descricao = 'Escolha a escola, as peças e o tamanho. Peça até 03/01 com o preço atual e receba antes da volta às aulas.'

export const metadata: Metadata = {
  metadataBase: new URL('https://nice-confecoes.vercel.app'),
  title: 'Uniformes escolares · Nice Confecções',
  description: descricao,
  openGraph: {
    type: 'website', locale: 'pt_BR', siteName: 'Nice Confecções', url: '/uniformes',
    title: 'Uniformes escolares 2027 · Nice Confecções', description: descricao,
    images: [{ url: '/uniformes/og.jpg', width: 1200, height: 630, alt: 'Uniformes escolares da Nice Confecções' }],
  },
  other: { 'color-scheme': 'light' },
}

export default function Page() {
  return <PedidoUniformes />
}
