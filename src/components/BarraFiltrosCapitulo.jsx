import { useEffect, useRef } from 'react'
import { Chevron, MaisCirculo, CalendarioIcone } from './Icons.jsx'
import { Cadeado } from './TileConteudo.jsx'
import MenuFiltro from './MenuFiltro.jsx'
import Toggle from './Toggle.jsx'
import { rotuloChip } from '../lib/hub.js'
import { temFiltro } from '../lib/capitulo.js'

// RI-2303/RI-2304: "Adicionar conteúdo" como no Capitulo.dc.html, estático (mãozinha, hover, fora do Tab, sem ação)
export function AdicionarConteudo() {
  return (
    <span className="capitulo-adicionar" aria-hidden="true">
      <MaisCirculo />Adicionar conteúdo<Chevron size={16} />
    </span>
  )
}

// RI-2303: "Formato" (menu com os tipos do capítulo, só vale ao aplicar), "Agendados" e "Exclusivos do professor" (liga e
// desliga, `aria-pressed`) e "Limpar filtros" (aparece com algum filtro ligado); à direita, "Agendamento em massa" e
// "Adicionar conteúdo", estáticos. `menuAberto`/`onMenu` vêm da tela: só um menu aberto por vez
export default function BarraFiltrosCapitulo({ filtros, onFiltros, onLimpar, formatos, menuAberto, onMenu }) {
  const raiz = useRef(null)
  const chip = useRef(null)
  const CHIP_FORMATO = { key: 'formato', base: 'Formato', opcoes: formatos, multi: true }

  useEffect(() => {
    if (!menuAberto) return undefined
    const fora = (e) => { if (!raiz.current?.contains(e.target)) onMenu(false) }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [menuAberto]) // eslint-disable-line react-hooks/exhaustive-deps

  const aoTeclar = (e) => {
    if (e.key === 'Escape' && menuAberto) { onMenu(false); chip.current?.focus() }
  }

  const formatoAtivo = filtros.formato.length > 0
  return (
    <div className="capitulo-filtros" ref={raiz} onKeyDown={aoTeclar}>
      <div className="capitulo-filtros__esquerda">
        <div className="chip-wrap">
          <button
            type="button"
            ref={chip}
            className={`chip${formatoAtivo ? ' chip--ativo' : ''}`}
            aria-expanded={menuAberto}
            aria-haspopup="true"
            onClick={() => onMenu(!menuAberto)}
          >
            {rotuloChip(CHIP_FORMATO, filtros.formato)} <Chevron size={16} dir={menuAberto ? 'up' : 'down'} />
          </button>
          {menuAberto && (
            <MenuFiltro
              opcoes={CHIP_FORMATO.opcoes}
              multi
              aplicado={filtros.formato}
              base={CHIP_FORMATO.base}
              onAplicar={(v) => { onFiltros({ ...filtros, formato: v.length === formatos.length ? [] : v }); onMenu(false); chip.current?.focus() }}
            />
          )}
        </div>
        <button
          type="button"
          className={`chip capitulo-filtros__agendados${filtros.agendados ? ' chip--ativo' : ''}`}
          aria-pressed={filtros.agendados}
          onClick={() => onFiltros({ ...filtros, agendados: !filtros.agendados })}
        >
          <CalendarioIcone size={16} />Agendados
        </button>
        <button
          type="button"
          className={`chip capitulo-filtros__agendados${filtros.exclusivos ? ' chip--ativo' : ''}`}
          aria-pressed={filtros.exclusivos}
          onClick={() => onFiltros({ ...filtros, exclusivos: !filtros.exclusivos })}
        >
          <Cadeado size={16} />Exclusivos do professor
        </button>
        {temFiltro(filtros) && <button type="button" className="link" onClick={onLimpar}>Limpar filtros</button>}
      </div>
      <div className="capitulo-filtros__direita">
        <span className="capitulo-filtros__massa" aria-hidden="true">Agendamento em massa<Toggle ligado={false} /></span>
        <AdicionarConteudo />
      </div>
    </div>
  )
}
