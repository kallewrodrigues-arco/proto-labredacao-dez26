import { GestaoIcone } from './Icons.jsx'

// Gestão RI-506: três cards (144×104) e, à direita, um botão (208×48)
function CartaoAcao({ icone, rotulo, onClick }) {
  const conteudo = (
    <>
      <GestaoIcone nome={icone} />
      <span className="gestao-acao__rotulo">{rotulo}</span>
    </>
  )
  return onClick
    ? <button type="button" className="gestao-acao gestao-acao--cartao gestao-acao--ativa" onClick={onClick}>{conteudo}</button>
    : <span className="gestao-acao gestao-acao--cartao">{conteudo}</span>
}

// Ordem: "Proposta", "Agendar" e "Baixar cartões" (simulado); à direita, "Resultados" sozinho, alinhado ao topo dos cards
// (desabilitado em todos os status: esmaecido, sem hover, fora do Tab, sem dica — PAD-504). Ajustes Gestão anexos
// RI-1601: "Baixar proposta" saiu
export default function AcoesGestao({ onProposta, onAplicar, onBaixarCartoes }) {
  return (
    <div className="gestao-acoes">
      <CartaoAcao icone="proposta" rotulo="Proposta" onClick={onProposta} />
      <CartaoAcao icone="aplicar" rotulo="Agendar" onClick={onAplicar} />
      <CartaoAcao icone="cartoes" rotulo="Baixar cartões" onClick={onBaixarCartoes} />
      <span className="gestao-acao gestao-acao--botao gestao-acao--desabilitada" aria-disabled="true">
        <GestaoIcone nome="resultados" />
        <span className="gestao-acao__rotulo">Resultados</span>
      </span>
    </div>
  )
}
