import { useEffect, useRef, useState } from 'react'

// Menu de filtro compartilhado (Hub RI-010 / TELA-002 RI-112): abre abaixo do chip,
// só vale ao clicar "Aplicar"; "Limpar" desmarca as opções (ou volta ao padrão, se houver).
export default function MenuFiltro({ opcoes, multi, aplicado, padrao = null, base, onAplicar }) {
  const [rascunho, setRascunho] = useState(aplicado)
  const ref = useRef(null)

  useEffect(() => {
    ref.current?.querySelector('input')?.focus()
  }, [])

  const marcar = (op) =>
    setRascunho(multi ? (rascunho.includes(op) ? rascunho.filter((o) => o !== op) : [...rascunho, op]) : op)
  const limpar = () => setRascunho(multi ? [] : padrao)
  const marcado = (op) => (multi ? rascunho.includes(op) : rascunho === op)

  return (
    <div className="menu-filtro" ref={ref} role="group" aria-label={base}>
      <div className="menu-filtro__opcoes">
        {opcoes.map((op) => (
          <label key={op} className="menu-filtro__opcao">
            <input type={multi ? 'checkbox' : 'radio'} checked={marcado(op)} onChange={() => marcar(op)} />
            <span>{op}</span>
          </label>
        ))}
      </div>
      <div className="menu-filtro__acoes">
        <button type="button" className="btn btn--texto" onClick={limpar}>Limpar</button>
        <button type="button" className="btn btn--primario" onClick={() => onAplicar(rascunho)}>Aplicar</button>
      </div>
    </div>
  )
}
