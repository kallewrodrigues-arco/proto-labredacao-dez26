import { useEffect, useRef } from 'react'
import CalendarioSimples from './CalendarioSimples.jsx'
import { Calendar, Clock, XIcone } from './Icons.jsx'
import { mascaraData, mascaraHora, parseData, formatarData, HORARIOS } from '../lib/aplicar.js'

// Configurar aplicação RI-608: campo de data (dd/mm/aaaa) ou de hora (hh:mm) com máscara, seletor (calendário ou lista
// de 30 em 30 minutos) e botão limpar. `aberto` vem do pai: só um seletor aberto por vez.
export default function CampoPeriodo({ id, tipo, rotulo, opcional, valor, onChange, erro, minimo, aberto, onAbrir, onFechar }) {
  const raiz = useRef(null)
  const botao = useRef(null)
  const ehData = tipo === 'data'

  useEffect(() => {
    if (!aberto) return undefined
    const fora = (e) => { if (!raiz.current?.contains(e.target)) onFechar() }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto])

  // Esc fecha o seletor sem mudar o campo e devolve o foco ao ícone (RI-608/RI-616)
  const aoTeclar = (e) => {
    if (e.key === 'Escape' && aberto) { e.preventDefault(); e.stopPropagation(); onFechar(); botao.current?.focus() }
  }
  const escolher = (texto) => { onChange(texto); onFechar(); botao.current?.focus() }

  return (
    <div className="apl-campo" ref={raiz} onKeyDown={aoTeclar}>
      <label className="apl-campo__rotulo" htmlFor={id}>{rotulo}{opcional && <em> (opcional)</em>}</label>
      <div className={`apl-campo__caixa${erro ? ' apl-campo__caixa--erro' : ''}`}>
        <input
          id={id}
          data-campo={id}
          className="apl-campo__input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder={ehData ? 'dd/mm/aaaa' : '00:00'}
          maxLength={ehData ? 10 : 5}
          value={valor}
          aria-invalid={erro ? 'true' : undefined}
          aria-describedby={erro ? `${id}-erro` : undefined}
          onChange={(e) => onChange(ehData ? mascaraData(e.target.value) : mascaraHora(e.target.value))}
        />
        {valor && (
          <button type="button" className="apl-campo__icone" aria-label={`Limpar ${rotulo.toLowerCase()}`} onClick={() => onChange('')}>
            <XIcone size={20} />
          </button>
        )}
        <button
          type="button"
          ref={botao}
          className="apl-campo__icone"
          aria-label={ehData ? `Abrir calendário de ${rotulo.toLowerCase()}` : `Abrir horários de ${rotulo.toLowerCase()}`}
          aria-expanded={aberto}
          onClick={() => (aberto ? onFechar() : onAbrir())}
        >
          {ehData ? <Calendar size={20} /> : <Clock size={20} />}
        </button>
        {aberto && (
          <div className="apl-campo__seletor">
            {ehData ? (
              <CalendarioSimples valor={parseData(valor)} minimo={minimo} onEscolher={(d) => escolher(formatarData(d))} />
            ) : (
              <ul className="apl-horas" role="listbox" aria-label="Horários">
                {HORARIOS.map((h) => (
                  <li key={h}>
                    <button type="button" role="option" aria-selected={h === valor} className={`apl-horas__item${h === valor ? ' apl-horas__item--escolhido' : ''}`} onClick={() => escolher(h)}>{h}</button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>
      {erro && <span id={`${id}-erro`} className="apl-campo__erro" role="alert">{erro}</span>}
    </div>
  )
}
