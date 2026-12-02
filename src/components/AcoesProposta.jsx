import { useState } from 'react'
import { DownloadIcone, ComputerFile, Upload, Checklist, AnswerSheet, Chart } from './Icons.jsx'
import MenuMaisAcoes, { MenuBotao } from './MenuMaisAcoes.jsx'
import { acoesDaBarra } from '../lib/atividade.js'
import { baixarMateriais } from '../lib/download.js'

// Proposta RI-412: duas opções, nesta ordem (PAD-420: o toast de "Baixar cartões" diz "Cartões resposta")
const OPCOES_DOWNLOAD = [
  { id: 'proposta', rotulo: 'Baixar proposta', arquivo: 'Proposta de redação', icone: <DownloadIcone size={16} /> },
  { id: 'cartoes', rotulo: 'Baixar cartões', arquivo: 'Cartões resposta', icone: <AnswerSheet /> },
]

const ICONES_PRINCIPAL = {
  aplicar: <ComputerFile size={16} />,
  enviar: <Upload size={16} />,
  corrigir: <Checklist size={16} />,
  resultados: <Chart />,
}

// Proposta RI-417: botão principal (32 px). "Aplicar", "Corrigir" (Correção de redação RI-914) e "Enviar cartões"
// (Ajustes gerais RI-1034) são funcionais; "Mostrar resultados" é estático (sem hover, sem cursor de clique e fora do Tab)
function BotaoPrincipal({ principal, onAcao }) {
  const classe = `prop-principal prop-principal--${principal.estilo}`
  const conteudo = <>{ICONES_PRINCIPAL[principal.icone]} {principal.rotulo}</>
  if (principal.funcional) {
    return <button type="button" className={classe} onClick={() => onAcao(principal.id)}>{conteudo}</button>
  }
  return <span className={classe}>{conteudo}</span>
}

// Proposta RI-403/RI-417 a RI-421: à direita da barra — "Mais ações" (o menu único, Ajustes gerais RI-1033), download e
// o botão principal pelo status. `onAcao(id)` recebe 'aplicar', 'enviar', 'corrigir' ou 'gerenciar'
// Materiais reais RI-1310: com `materiais`, "Baixar proposta" baixa de verdade (zip ou PDF); o resto segue simulado
export default function AcoesProposta({ atividade, materiais, onBaixar, onAcao }) {
  const escolher = (opcao) => {
    if (opcao.id === 'proposta' && materiais) onBaixar(baixarMateriais(atividade.nome, materiais))
    else onBaixar(opcao.arquivo)
  }
  const [aberto, setAberto] = useState(null) // RI-418: 'mais' | 'baixar' | null
  const { principal } = acoesDaBarra(atividade)

  return (
    <div className="prop-acoes">
      <MenuMaisAcoes
        atividade={atividade}
        aberto={aberto === 'mais'}
        onAlternar={() => setAberto((a) => (a === 'mais' ? null : 'mais'))}
        onFechar={() => setAberto(null)}
        onEscolher={onAcao}
      />
      <MenuBotao
        classe="prop-download"
        rotulo="Baixar"
        icone={<DownloadIcone />}
        aberto={aberto === 'baixar'}
        onAlternar={() => setAberto((a) => (a === 'baixar' ? null : 'baixar'))}
        onFechar={() => setAberto(null)}
      >
        {(fechar) => OPCOES_DOWNLOAD.map((opcao) => (
          <button
            key={opcao.id}
            type="button"
            role="menuitem"
            className="prop-download__opcao"
            onClick={() => { fechar(); escolher(opcao) }}
          >
            {opcao.icone}
            {opcao.rotulo}
          </button>
        ))}
      </MenuBotao>
      <BotaoPrincipal principal={principal} onAcao={onAcao} />
    </div>
  )
}
