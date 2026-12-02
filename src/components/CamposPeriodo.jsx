import CampoPeriodo from './CampoPeriodo.jsx'
import { parseData, HOJE } from '../lib/aplicar.js'

// Configurar aplicação RI-608: os 4 campos — data inicial, hora inicial, data final (opcional) e hora final (opcional).
// `valor` é { dataInicial, horaInicial, dataFinal, horaFinal }; `prefixo` identifica o conjunto (único ou de uma turma).
export default function CamposPeriodo({ prefixo, valor, onChange, erros = {}, seletor, setSeletor }) {
  const campo = (chave, tipo, rotulo, opcional, minimo) => {
    const id = `${prefixo}-${chave}`
    return (
      <CampoPeriodo
        key={chave}
        id={id}
        tipo={tipo}
        rotulo={rotulo}
        opcional={opcional}
        valor={valor[chave]}
        erro={erros[chave]}
        minimo={minimo}
        aberto={seletor === id}
        onAbrir={() => setSeletor(id)}
        onFechar={() => setSeletor((s) => (s === id ? null : s))}
        onChange={(v) => onChange({ ...valor, [chave]: v })}
      />
    )
  }
  // Datas anteriores a 20/10/2026 ficam desabilitadas na inicial; na final, as anteriores à data inicial escolhida
  const minimoFinal = parseData(valor.dataInicial) ?? HOJE
  return (
    <div className="apl-campos">
      {campo('dataInicial', 'data', 'Data inicial', false, HOJE)}
      {campo('horaInicial', 'hora', 'Hora inicial', false)}
      {campo('dataFinal', 'data', 'Data final', true, minimoFinal)}
      {campo('horaFinal', 'hora', 'Hora final', true)}
    </div>
  )
}
