'use client'
import { useState } from 'react'
import clsx from 'clsx'
import ResumoSemana from './ResumoSemana'
import Indicadores from './Indicadores'

// /dashboard — duas abas. "Resumo da semana" abre primeiro; "Indicadores" é o
// painel da Fase H, intacto. Quem entra aqui já é só gestor/recepcionista
// (rota fora de LEITURA_PRODUCAO em src/lib/permissoes.ts).

type Aba = 'resumo' | 'indicadores'

const ABAS: { id: Aba; rotulo: string }[] = [
  { id: 'resumo', rotulo: 'Resumo da semana' },
  { id: 'indicadores', rotulo: 'Indicadores' },
]

export default function DashboardPage() {
  const [aba, setAba] = useState<Aba>('resumo')

  return (
    <div className="flex flex-col gap-4">
      <div role="tablist" aria-label="Visão do painel" className="flex gap-2 print:hidden">
        {ABAS.map(a => (
          <button
            key={a.id}
            type="button"
            role="tab"
            id={`aba-${a.id}`}
            aria-selected={aba === a.id}
            aria-controls={`painel-${a.id}`}
            onClick={() => setAba(a.id)}
            className={clsx(
              'rounded-xl px-5 py-2.5 text-base font-bold transition-colors',
              aba === a.id
                ? 'bg-marca text-white'
                : 'border border-borda bg-superficie text-suave hover:text-conteudo',
            )}
          >
            {a.rotulo}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`painel-${aba}`} aria-labelledby={`aba-${aba}`}>
        {aba === 'resumo' ? <ResumoSemana /> : <Indicadores />}
      </div>
    </div>
  )
}
