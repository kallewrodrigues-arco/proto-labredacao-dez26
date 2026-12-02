// Configurar aplicação RI-604/RI-610/RI-611: opção de rádio com título e descrição.
// - `onSelecionar` ausente = estática (sem hover, sem cursor de clique, fora do Tab).
// - `desabilitada` = esmaecida.
export default function OpcaoRadio({ nome, valor, titulo, descricao, marcada, desabilitada, onSelecionar }) {
  const bolinha = <span className={`apl-radio__bolinha${marcada ? ' apl-radio__bolinha--marcada' : ''}${desabilitada ? ' apl-radio__bolinha--desabilitada' : ''}`} />
  if (!onSelecionar) {
    return (
      <div className={`apl-radio${desabilitada ? ' apl-radio--desabilitada' : ''}`} role="presentation">
        <span className="apl-radio__caixa">{bolinha}</span>
        <span className="apl-radio__texto"><strong>{titulo}</strong><span>{descricao}</span></span>
      </div>
    )
  }
  return (
    <label className="apl-radio apl-radio--ativo">
      <input type="radio" className="apl-radio__input" name={nome} value={valor} checked={marcada} onChange={() => onSelecionar(valor)} />
      <span className="apl-radio__caixa">{bolinha}</span>
      <span className="apl-radio__texto"><strong>{titulo}</strong><span>{descricao}</span></span>
    </label>
  )
}
