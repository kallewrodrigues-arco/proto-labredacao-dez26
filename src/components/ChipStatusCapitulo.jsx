import { useEffect, useRef } from 'react'
import { Chevron, Check, Circulo, StatusPlay, StatusCheck } from './Icons.jsx'
import { STATUS_CAPITULO } from '../lib/caderno.js'

// Seção novo layout RI-1404/RI-1422 (Figma 6285-85489 e 6458-50486): cores iguais às tags da TELA-003 e ícone por status
// (Planejado círculo, Em andamento play, Finalizado check)
const CLASSE_STATUS = { Planejado: 'tag-status--nao-iniciada', 'Em andamento': 'tag-status--em-andamento', Concluído: 'tag-status--concluida' }
const ICONE_STATUS = { Planejado: Circulo, 'Em andamento': StatusPlay, Concluído: StatusCheck }

// Tag de status sem menu (banner da TELA-003, RI-208), com o mesmo ícone do chip
export function TagStatusCapitulo({ status }) {
  const Icone = ICONE_STATUS[status]
  return <span className={`tag-status tag-status--icone ${CLASSE_STATUS[status]}`}><Icone />{status}</span>
}

// RI-1404: chip com o status atual e menu de 3 itens em ordem fixa, ✓ no atual. Abre logo abaixo, alinhado à esquerda;
// escolher fecha e muda. Esc fecha e devolve o foco ao chip; clicar fora fecha. ↑ ↓ andam, Enter escolhe. `aberto`/`onAbrir`
// vêm da tela para haver só um menu aberto por vez. Usado no cabeçalho da TELA-004 e nas linhas da TELA-003
export default function ChipStatusCapitulo({ status, aberto, onAbrir, onFechar, onEscolher, rotulo = 'Status do capítulo' }) {
  const raiz = useRef(null)
  const chip = useRef(null)
  const itens = () => [...(raiz.current?.querySelectorAll('[role="menuitemradio"]') ?? [])]
  const Icone = ICONE_STATUS[status]

  useEffect(() => {
    if (!aberto) return undefined
    itens()[STATUS_CAPITULO.indexOf(status)]?.focus()
    const fora = (e) => { if (!raiz.current?.contains(e.target)) onFechar() }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto]) // eslint-disable-line react-hooks/exhaustive-deps

  const fechar = () => { onFechar(); chip.current?.focus() }
  const aoTeclar = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const lista = itens()
    const atual = lista.indexOf(document.activeElement)
    lista[(atual + (e.key === 'ArrowDown' ? 1 : -1) + lista.length) % lista.length].focus()
  }

  return (
    <div className="capitulo-status" ref={raiz} onKeyDown={aberto ? aoTeclar : undefined}>
      <button
        type="button"
        ref={chip}
        className={`capitulo-status__chip tag-status tag-status--icone ${CLASSE_STATUS[status]}`}
        aria-haspopup="menu"
        aria-expanded={aberto}
        aria-label={`${rotulo}: ${status}`}
        onClick={() => (aberto ? onFechar() : onAbrir())}
      >
        <Icone />
        {status}
        <Chevron size={16} dir={aberto ? 'up' : 'down'} />
      </button>
      {aberto && (
        <div className="capitulo-status__menu" role="menu" aria-label={rotulo} data-estado="EST-1405">
          {STATUS_CAPITULO.map((s) => (
            <button
              key={s}
              type="button"
              role="menuitemradio"
              aria-checked={s === status}
              className="capitulo-status__item"
              onClick={() => { fechar(); onEscolher(s) }}
            >
              <span>{s}</span>
              {s === status && <Check />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
