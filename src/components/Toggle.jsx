// Configurar aplicação RI-607: interruptor. Sem `onChange` é só visual (estático: sem hover, sem cursor de clique, fora do Tab).
export default function Toggle({ ligado, onChange, rotulo }) {
  const trilho = <span className={`apl-toggle__trilho${ligado ? ' apl-toggle__trilho--ligado' : ''}`}><span className="apl-toggle__bolinha" /></span>
  if (!onChange) return <span className="apl-toggle" aria-hidden="true">{trilho}</span>
  return (
    <button type="button" role="switch" aria-checked={ligado} aria-label={rotulo} className="apl-toggle apl-toggle--botao" onClick={() => onChange(!ligado)}>
      {trilho}
    </button>
  )
}
