import { useEffect, useRef, useState } from 'react'
import { Chevron } from './Icons.jsx'
import { MESES, DIAS_SEMANA, HOJE } from '../lib/aplicar.js'

const mesmoDia = (a, b) => a && b && a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate()
const semHora = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// Configurar aplicação RI-608: calendário simples — mês com setas, dias da semana, hoje destacado e dias anteriores
// ao mínimo desabilitados. Clicar num dia escolhe e o campo fecha o calendário.
export default function CalendarioSimples({ valor, minimo, onEscolher }) {
  const base = valor ?? minimo ?? HOJE
  const [mes, setMes] = useState(new Date(base.getFullYear(), base.getMonth(), 1))
  const raiz = useRef(null)

  // Ao abrir, o foco vai para o dia escolhido, para hoje ou para o primeiro dia habilitado
  useEffect(() => {
    const alvo = raiz.current?.querySelector('.apl-cal__dia--escolhido:not(:disabled)')
      ?? raiz.current?.querySelector('.apl-cal__dia--hoje:not(:disabled)')
      ?? raiz.current?.querySelector('.apl-cal__dia:not(:disabled)')
    alvo?.focus()
  }, [])

  const primeiroDiaSemana = mes.getDay()
  const diasNoMes = new Date(mes.getFullYear(), mes.getMonth() + 1, 0).getDate()
  const celulas = [...Array(primeiroDiaSemana).fill(null), ...Array.from({ length: diasNoMes }, (_, i) => new Date(mes.getFullYear(), mes.getMonth(), i + 1))]
  const desabilitado = (d) => minimo && d < semHora(minimo)
  const mudarMes = (n) => setMes(new Date(mes.getFullYear(), mes.getMonth() + n, 1))

  return (
    <div className="apl-cal" ref={raiz} role="dialog" aria-label="Calendário">
      <div className="apl-cal__topo">
        <button type="button" className="apl-cal__seta" onClick={() => mudarMes(-1)} aria-label="Mês anterior"><Chevron size={16} dir="left" /></button>
        <strong>{MESES[mes.getMonth()]} de {mes.getFullYear()}</strong>
        <button type="button" className="apl-cal__seta" onClick={() => mudarMes(1)} aria-label="Próximo mês"><Chevron size={16} dir="right" /></button>
      </div>
      <div className="apl-cal__grade">
        {DIAS_SEMANA.map((d, i) => <span key={i} className="apl-cal__semana">{d}</span>)}
        {celulas.map((d, i) => d ? (
          <button
            key={i}
            type="button"
            className={`apl-cal__dia${mesmoDia(d, HOJE) ? ' apl-cal__dia--hoje' : ''}${mesmoDia(d, valor) ? ' apl-cal__dia--escolhido' : ''}`}
            disabled={desabilitado(d)}
            onClick={() => onEscolher(d)}
            aria-label={`${d.getDate()} de ${MESES[d.getMonth()]} de ${d.getFullYear()}`}
          >
            {d.getDate()}
          </button>
        ) : <span key={i} />)}
      </div>
    </div>
  )
}
