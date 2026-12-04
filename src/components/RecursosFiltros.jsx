import { useEffect, useRef, useState } from 'react'
import { IcoRec } from './RecursosBase.jsx'
import { useFecharFora } from './useFecharFora.js'

const Seta = () => (
  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true"><polyline points="6 9 12 15 18 9" /></svg>
)
const Lupa = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7" /><line x1="21" y1="21" x2="16.7" y2="16.7" /></svg>
)

export const Caixa = ({ marcada, misto = false }) => (
  <span className={`rec-caixa${marcada ? ' rec-caixa--on' : ''}`} aria-hidden="true">{marcada && <IcoRec nome={misto ? 'remove-01' : 'tick-02'} size={12} />}</span>
)

// Esc fecha o menu aberto (só ele)
export function useEsc(aberto, fechar) {
  useEffect(() => {
    if (!aberto) return undefined
    // Captura: o menu fecha antes e o Esc não chega ao painel ou à prévia que estão por baixo
    const f = (e) => { if (e.key === 'Escape') { e.stopPropagation(); fechar() } }
    window.addEventListener('keydown', f, true)
    return () => window.removeEventListener('keydown', f, true)
  }, [aberto, fechar])
}

export { useFecharFora }

// Chip com menu de caixas de seleção (artefato `chipFiltro`): Formato, Série e Coleção
export function ChipFiltro({ rotulo, opcoes, marcados, aberto, onAlternar, onFechar, onMarcar, onLimpar, icones }) {
  useEsc(aberto, onFechar)
  const raiz = useRef(null)
  useFecharFora(aberto, onFechar, raiz)
  const texto = marcados.length === 0 ? rotulo : marcados.length === 1 ? marcados[0] : `${marcados[0]} +${marcados.length - 1}`
  return (
    <div className="rec-chip-wrap" ref={raiz}>
      <button type="button" className={`rec-chip${marcados.length || aberto ? ' rec-chip--ativo' : ''}`} aria-expanded={aberto} onClick={onAlternar}>{texto} <Seta /></button>
      {aberto && (
        <>
          <div className="rec-menu-filtro" role="group" aria-label={rotulo}>
            <div className="rec-menu-filtro__lista">
              {opcoes.map((op, i) => {
                if (op === '-') return <div key={i} className="rec-menu-filtro__div" />
                if (op.startsWith('#')) return <div key={i} className="rec-menu-filtro__grupo">{op.slice(1)}</div>
                const on = marcados.includes(op)
                return (
                  <button key={op} type="button" role="checkbox" aria-checked={on} className="rec-menu-filtro__item" onClick={() => onMarcar(op)}>
                    <Caixa marcada={on} />
                    {icones?.[op] && <IcoRec nome={icones[op]} size={17} className="rec-menu-filtro__ico" />}
                    {op}
                  </button>
                )
              })}
            </div>
            <div className="rec-menu-filtro__pe"><button type="button" className="rec-link-limpar" onClick={onLimpar}>Limpar</button></div>
          </div>
        </>
      )}
    </div>
  )
}

// Disciplina (artefato `discOptions`): lista com busca "Pesquisar"
export function ChipDisciplina({ opcoes, marcados, aberto, onAlternar, onFechar, onMarcar, onLimpar }) {
  const [q, setQ] = useState('')
  useEsc(aberto, onFechar)
  const raiz = useRef(null)
  useFecharFora(aberto, onFechar, raiz)
  const vis = opcoes.filter((o) => !q.trim() || o.toLowerCase().includes(q.trim().toLowerCase()))
  const texto = marcados.length === 0 ? 'Disciplina' : marcados.length === 1 ? marcados[0] : `${marcados[0]} +${marcados.length - 1}`
  return (
    <div className="rec-chip-wrap" ref={raiz}>
      <button type="button" className={`rec-chip${marcados.length || aberto ? ' rec-chip--ativo' : ''}`} aria-expanded={aberto} onClick={onAlternar}>{texto} <Seta /></button>
      {aberto && (
        <>
          <div className="rec-menu-filtro" role="group" aria-label="Disciplina">
            <div className="rec-menu-filtro__busca">
              <label className="rec-campo-busca"><Lupa /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Pesquisar" aria-label="Pesquisar disciplina" /></label>
            </div>
            <div className="rec-menu-filtro__lista rec-menu-filtro__lista--borda">
              {vis.map((op) => {
                const on = marcados.includes(op)
                return (
                  <button key={op} type="button" role="checkbox" aria-checked={on} className="rec-menu-filtro__item" onClick={() => onMarcar(op)}>
                    <Caixa marcada={on} />{op}
                  </button>
                )
              })}
              {q.trim() && vis.length === 0 && <div className="rec-menu-filtro__vazio">Nenhuma disciplina encontrada.</div>}
            </div>
            <div className="rec-menu-filtro__pe"><button type="button" className="rec-link-limpar" onClick={onLimpar}>Limpar</button></div>
          </div>
        </>
      )}
    </div>
  )
}
