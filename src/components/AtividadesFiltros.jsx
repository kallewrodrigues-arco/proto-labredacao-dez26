import { useRef, useState } from 'react'
import { Chevron, ChipIcone, Search } from './Icons.jsx'
import MenuFiltro from './MenuFiltro.jsx'
import { useFecharFora } from './useFecharFora.js'
import { rotuloChip } from '../lib/hub.js'
import { PERIODOS } from '../lib/disciplina.js'

// RI-112, RI-113: chips da aba Atividades (Tipo e Docente multi-escolha; Período única). Sem o chip do ano (Ajustes
// agendamento RI-1512; continua no Hub)
function chipsConfig(opcoesTipo, opcoesDocente) {
  return [
    { key: 'tipo', base: 'Tipo de atividade', opcoes: opcoesTipo, multi: true },
    { key: 'periodo', base: 'Período de agendamento', opcoes: PERIODOS, multi: false },
    { key: 'docente', base: 'Docente', opcoes: opcoesDocente, multi: true },
  ]
}

// `chipsHub` (TELA-009, RI-811/RI-812): lista completa de chips, incluindo o de ano (escolha única, sempre azul,
// "Limpar" volta ao padrão) e os ícones do Figma; sem ele, vale a configuração da TELA-002 (RI-112)
export default function AtividadesFiltros({
  busca, onBusca, filtros, onAplicar, onLimpar, limparDesabilitado, opcoesTipo, opcoesDocente, chipsHub, chipsTurma,
}) {
  const [aberto, setAberto] = useState(null)
  const raiz = useRef(null)

  // C-62: só o chip com menu aberto conta como "dentro"; busca, outros chips e "Limpar filtros" respondem no primeiro clique e o menu fecha
  useFecharFora(aberto !== null, () => setAberto(null), () => raiz.current?.querySelector(`[data-chip="${aberto}"]`)?.closest('.chip-wrap'))

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && aberto) {
      raiz.current?.querySelector(`[data-chip="${aberto}"]`)?.focus()
      setAberto(null)
    }
  }

  const chips = chipsHub ?? chipsTurma ?? chipsConfig(opcoesTipo, opcoesDocente)

  return (
    <section className={`filtros disc-filtros${chipsHub ? ' hub-filtros' : ''}`} ref={raiz} onKeyDown={onKeyDown}>
      <label className="busca">
        <Search size={20} />
        <input
          type="text"
          value={busca}
          onChange={(e) => onBusca(e.target.value)}
          placeholder="Buscar atividade..."
          aria-label="Buscar atividade..."
        />
      </label>

      <div className="chips">
        {chips.map((cfg) => {
          // TELA-014 RI-2004: chip estático ("Disciplina"): mãozinha e hover, sem menu e fora do Tab
          if (cfg.estatico) {
            return (
              <span key={cfg.key} className="chip chip--estatico">
                {cfg.icone && <ChipIcone nome={cfg.icone} />}{cfg.base} <Chevron size={16} dir="down" />
              </span>
            )
          }
          const valor = filtros[cfg.key]
          const ativo = cfg.sempreAtivo || (cfg.multi ? valor.length > 0 : valor !== null)
          return (
            <div key={cfg.key} className="chip-wrap">
              <button
                type="button"
                data-chip={cfg.key}
                className={`chip${ativo ? ' chip--ativo' : ''}`}
                aria-expanded={aberto === cfg.key}
                aria-haspopup="true"
                onClick={() => setAberto(aberto === cfg.key ? null : cfg.key)}
              >
                {cfg.icone && <ChipIcone nome={cfg.icone} />}{rotuloChip(cfg, valor)} <Chevron size={16} dir={aberto === cfg.key ? 'up' : 'down'} />
              </button>
              {aberto === cfg.key && (
                <MenuFiltro
                  opcoes={cfg.opcoes}
                  multi={cfg.multi}
                  aplicado={valor}
                  padrao={cfg.padrao}
                  base={cfg.base}
                  onAplicar={(v) => { onAplicar({ [cfg.key]: v }); setAberto(null) }}
                />
              )}
            </div>
          )
        })}
        <button type="button" className="link" disabled={limparDesabilitado} onClick={onLimpar}>
          Limpar filtros
        </button>
      </div>
    </section>
  )
}
