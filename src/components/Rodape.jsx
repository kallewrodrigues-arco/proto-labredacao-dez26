import { Chevron } from './Icons.jsx'
import data from '../mock-data.json'

// `opcoes`: itens por página (Hub de Atividades RI-819: 10, 25 e 50); sem ela, as opções de `data.itensPorPagina`
export default function Rodape({ limite, onLimite, pagina, total, onPagina, opcoes = data.itensPorPagina }) {
  return (
    <footer className="rodape">
      <label className="rodape__itens">
        <select value={limite} onChange={(e) => onLimite(Number(e.target.value))}>
          {opcoes.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        itens por página
      </label>
      <nav className="paginacao" aria-label="Paginação">
        <button type="button" className="pag" disabled={pagina === 1} onClick={() => onPagina(pagina - 1)} aria-label="Página anterior">
          <Chevron dir="left" />
        </button>
        {Array.from({ length: total }, (_, i) => i + 1).map((n) => (
          <button key={n} type="button" className={`pag${n === pagina ? ' pag--ativa' : ''}`}
            aria-current={n === pagina ? 'page' : undefined} onClick={() => onPagina(n)}>{n}</button>
        ))}
        <button type="button" className="pag" disabled={pagina === total} onClick={() => onPagina(pagina + 1)} aria-label="Próxima página">
          <Chevron dir="right" />
        </button>
      </nav>
    </footer>
  )
}
