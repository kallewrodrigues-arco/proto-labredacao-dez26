import { useEffect, useMemo, useRef, useState } from 'react'
import BarraCapitulo from './components/BarraCapitulo.jsx'
import SidebarProposta from './components/SidebarProposta.jsx'
import DocumentoProposta from './components/DocumentoProposta.jsx'
import PlayerVideo from './components/PlayerVideo.jsx'
import AcoesProposta from './components/AcoesProposta.jsx'
import ToastDownload from './components/ToastDownload.jsx'
import useEnvioCartoes from './components/useEnvioCartoes.jsx'
import { buscarAtividade, itensDaSidebar, estadoInicialSidebar, itemDaSidebar } from './lib/atividade.js'
import { materiaisDaAtividade } from './marca.js'
import { statusDaProposta } from './lib/statusProposta.js'
import data from './mock-data.json'

// Proposta RI-403: tela imersiva — só a barra com a seta de voltar e o nome da atividade (sem Shell)
export default function Tela005Proposta({ turmaId, disciplinaId, cadernoNome, capituloNome, atividadeNome, onVoltar, itemInicial, onAbrirGestao, onAbrirAplicar, onAbrirCorrigir }) {
  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  // RI-413: um novo download substitui o toast atual (o id reinicia os 5 s)
  const [toast, setToast] = useState(null)
  // Ajustes gerais RI-1034: drawer de envio sobre a TELA-005; `versao` relê a atividade depois do envio
  const envio = useEnvioCartoes({ turmaId, disciplinaId, onToast: setToast })
  const atividade = useMemo(
    () => (turma && disciplina ? buscarAtividade(turma, disciplina, cadernoNome, capituloNome, atividadeNome) : null),
    [turma, disciplina, cadernoNome, capituloNome, atividadeNome, envio.versao],
  )
  const itens = useMemo(() => (atividade ? itensDaSidebar(atividade) : []), [atividade])
  // RI-406: item inicial e grupo pelas tags; o estado só vale enquanto a tela está aberta (RI-402)
  // Materiais reais RI-1304/RI-1305: `grupoAberto` guarda o id do único grupo aberto, ou `null`
  const [selecionado, setSelecionado] = useState(() => estadoInicialSidebar(itens, itemInicial).selecionado)
  const [grupoAberto, setGrupoAberto] = useState(() => estadoInicialSidebar(itens, itemInicial).grupoAberto)
  // RI-408: trocar de item leva a rolagem da área central ao topo
  const centralRef = useRef(null)
  useEffect(() => { centralRef.current?.scrollTo(0, 0) }, [selecionado])
  if (!atividade) return null // RI-401: rota inválida não prevista (PAD-410)

  // Rodada 2 RI-2309 (doc 13 C-25): a tag mostra o status da atividade, não mais Visível/Oculto (fica só no Capítulo).
  // Pela Gestão (rota `/proposta`), regra do hub; por uma turma, o status naquela turma
  const status = statusDaProposta({ atividade, turmaId, disciplina, pelaGestao: itemInicial === 'proposta' })
  const claro = selecionado === 'apoio'
  // RI-1306: item com PDF próprio da atividade (só nas que têm material real)
  const itemAtivo = itemDaSidebar(itens, selecionado)
  const material = itemAtivo?.tipo === 'pdf' ? itemAtivo : null

  // Ajustes gerais RI-1033/RI-1034: botão principal e menu "Mais ações" levam aos mesmos destinos
  const aoAcao = (id) => {
    if (id === 'aplicar') onAbrirAplicar()
    else if (id === 'enviar') envio.abrir(atividade)
    else if (id === 'corrigir') onAbrirCorrigir()
    else if (id === 'gerenciar') onAbrirGestao()
  }

  return (
    <div className="tela-proposta" data-tela="TELA-005">
      <BarraCapitulo nome={atividade.nome} onVoltar={onVoltar}>
        <AcoesProposta
          atividade={atividade}
          materiais={materiaisDaAtividade(atividade.nome)}
          onAcao={aoAcao}
          onBaixar={(arquivo) => setToast({ id: Date.now(), arquivo })}
        />
      </BarraCapitulo>
      <ToastDownload toast={toast} onFechar={() => setToast(null)} />
      <div className="prop-corpo">
        <SidebarProposta
          status={status}
          itens={itens}
          selecionado={selecionado}
          onSelecionar={setSelecionado}
          grupoAberto={grupoAberto}
          onAlternarGrupo={(id) => setGrupoAberto((a) => (a === id ? null : id))}
        />
        <main className={`prop-central${claro ? ' prop-central--claro' : ''}`} data-item={selecionado} ref={centralRef}>
          {claro ? <PlayerVideo key={selecionado} origem={itemAtivo?.video} /> : <DocumentoProposta item={selecionado} material={material} />}
        </main>
      </div>
      {envio.drawer}
    </div>
  )
}
