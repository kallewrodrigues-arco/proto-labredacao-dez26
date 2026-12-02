// Gestão RI-507 + Ajustes Gestão cartões RI-1701: "Resumo" e "Cartões-resposta" são abas funcionais (clique, Enter,
// Espaço, cursor de mão, foco visível); a ativa tem texto escuro e linha azul. "Agendamentos" segue estática (sem hover,
// sem cursor de clique, fora do Tab). A linha cobre a largura toda do conteúdo.
const ABAS = [
  { id: 'resumo', nome: 'Resumo', funcional: true },
  { id: 'agendamentos', nome: 'Agendamentos', funcional: false },
  { id: 'cartoes', nome: 'Cartões-resposta', funcional: true },
]

export default function AbasGestao({ aba, onAba }) {
  return (
    <div className="gestao-abas">
      <div className="gestao-abas__lista" role="tablist">
        {ABAS.map(({ id, nome, funcional }) => {
          const classe = `gestao-aba${aba === id ? ' gestao-aba--ativa' : ''}`
          return funcional
            ? <button key={id} type="button" role="tab" aria-selected={aba === id} className={`${classe} gestao-aba--funcional`} onClick={() => onAba(id)}>{nome}</button>
            : <span key={id} className={classe}>{nome}</span>
        })}
      </div>
    </div>
  )
}
