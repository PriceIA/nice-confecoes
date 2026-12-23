// Desenho simples de cada peça, pintado nas cores da escola. Aparece onde ainda não
// há foto, para a vitrine nunca ter um quadro vazio. As cores são do TECIDO, não do
// tema: ficam iguais no claro e no escuro (por isso o `fill` literal).
import { useId } from 'react'
import { amostra, corDoFriso } from '@/lib/uniformes/catalogo'

type Forma = 'camiseta' | 'regata' | 'longa' | 'amarrada' | 'vestido' | 'calca' | 'bermuda' | 'saia' | 'blusa' | 'capuz' | 'body' | 'collant'

const CONTORNO = 'rgba(0,0,0,0.28)'

const FORMA_DO_PRODUTO: Record<string, Forma> = {
  mc: 'camiseta', algodao: 'camiseta', futcam: 'camiseta', regata: 'regata', ml: 'longa', amarrada: 'amarrada',
  vgode: 'vestido', vpolo: 'vestido',
  hcalca: 'calca', bailarina: 'calca', corsario: 'calca', mcalca: 'calca', tcalcaf: 'calca', tcalcas: 'calca',
  bermuda: 'bermuda', futberm: 'bermuda', ssinteira: 'saia', ssmeia: 'saia', balesaia: 'saia',
  hblusa: 'blusa', mblusa: 'blusa', tblusa: 'blusa', hcapuz: 'capuz', mcapuz: 'capuz', tcapuz: 'capuz',
  bodymc: 'body', bodyml: 'body', collant: 'collant',
}

const CAMINHO: Record<Forma, string> = {
  camiseta: 'M32 14 L18 20 L6 36 L18 44 L25 38 L25 90 L75 90 L75 38 L82 44 L94 36 L82 20 L68 14 Q50 26 32 14Z',
  regata: 'M35 10 L28 12 Q31 31 22 39 L22 90 L78 90 L78 39 Q69 31 72 12 L65 10 Q50 28 35 10Z',
  longa: 'M32 14 L18 20 L8 74 L19 76 L25 42 L25 90 L75 90 L75 42 L81 76 L92 74 L82 20 L68 14 Q50 26 32 14Z',
  amarrada: 'M32 14 L18 20 L6 36 L18 44 L25 38 L25 82 Q50 92 75 82 L75 38 L82 44 L94 36 L82 20 L68 14 Q50 26 32 14Z',
  vestido: 'M35 10 L24 16 L14 30 L25 37 L32 31 L34 50 L16 92 L84 92 L66 50 L68 31 L75 37 L86 30 L76 16 L65 10 Q50 22 35 10Z',
  calca: 'M27 10 L73 10 L78 92 L58 92 L50 38 L42 92 L22 92Z',
  bermuda: 'M24 22 L76 22 L83 72 L57 75 L50 44 L43 75 L17 72Z',
  saia: 'M28 24 L72 24 L85 74 Q50 82 15 74Z',
  blusa: 'M32 14 L18 20 L8 74 L19 76 L25 42 L25 90 L75 90 L75 42 L81 76 L92 74 L82 20 L68 14 Q50 22 32 14Z',
  capuz: 'M32 18 L18 24 L8 76 L19 78 L25 46 L25 92 L75 92 L75 46 L81 78 L92 76 L82 24 L68 18 Q66 4 50 4 Q34 4 32 18Z',
  body: 'M32 14 L20 20 L10 34 L21 41 L28 35 L28 68 Q38 90 50 90 Q62 90 72 68 L72 35 L79 41 L90 34 L80 20 L68 14 Q50 26 32 14Z',
  collant: 'M35 10 L29 12 Q32 30 26 38 L28 68 Q38 90 50 90 Q62 90 72 68 L74 38 Q68 30 71 12 L65 10 Q50 26 35 10Z',
}

export function Desenho({ chave, cor, className }: { chave: string; cor: string; className?: string }) {
  const forma = FORMA_DO_PRODUTO[chave] ?? 'camiseta'
  const fundo = amostra(cor || null)
  const friso = corDoFriso(cor)
  const luz = 'luz' + useId().replace(/:/g, '')
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden>
      <defs>
        <linearGradient id={luz} x1="0.15" y1="0" x2="0.85" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.5" stopColor="#fff" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity="0.14" />
        </linearGradient>
      </defs>
      <path d={CAMINHO[forma]} fill={fundo} stroke={CONTORNO} strokeWidth="1.2" strokeLinejoin="round" />
      <path d={CAMINHO[forma]} fill={`url(#${luz})`} />
      {friso && (forma === 'calca' || forma === 'bermuda') && (
        <>
          <path d={forma === 'calca' ? 'M25 12 L21 90' : 'M23 24 L18 70'} stroke={friso} strokeWidth="3" />
          <path d={forma === 'calca' ? 'M75 12 L79 90' : 'M77 24 L82 70'} stroke={friso} strokeWidth="3" />
        </>
      )}
      {friso && forma === 'saia' && <path d="M17 70 Q50 78 83 70" stroke={friso} strokeWidth="3" fill="none" />}
      {friso && (forma === 'camiseta' || forma === 'regata') && (
        <path d={forma === 'camiseta' ? 'M32 14 Q50 26 68 14' : 'M35 10 Q50 28 65 10'} stroke={friso} strokeWidth="3" fill="none" />
      )}
      {(forma === 'blusa' || forma === 'capuz') && <path d="M50 24 L50 90" stroke={CONTORNO} strokeWidth="1.5" />}
      {friso && (forma === 'blusa' || forma === 'capuz') && (
        <>
          <path d="M14 46 L10 72" stroke={friso} strokeWidth="2.5" />
          <path d="M86 46 L90 72" stroke={friso} strokeWidth="2.5" />
        </>
      )}
    </svg>
  )
}

/** Camiseta + bermuda da escola lado a lado — o "cartão" da escola enquanto não há foto. */
export function DesenhoUniforme({ camiseta, inferior, className }: { camiseta: string; inferior: string | null; className?: string }) {
  return (
    <div className={className} aria-hidden>
      <div className="flex h-full items-end justify-center gap-1">
        <Desenho chave="mc" cor={camiseta} className="h-[78%] w-auto" />
        <Desenho chave="bermuda" cor={inferior ?? ''} className="h-[58%] w-auto" />
      </div>
    </div>
  )
}
