import { useMemo, useRef, useState } from 'react'
import BreadcrumbVoltar from './components/BreadcrumbVoltar.jsx'
import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import { Chevron, DisciplinaIcone, TagIcone } from './components/Icons.jsx'
import { buscarAtividade } from './lib/atividade.js'
import { rotuloDoStatus } from './lib/disciplina.js'
import AcoesGestao from './components/AcoesGestao.jsx'
import AbasGestao from './components/AbasGestao.jsx'
import ResumoGestao from './components/ResumoGestao.jsx'
import CartoesGestao from './components/CartoesGestao.jsx'
import useEnvioCartoes from './components/useEnvioCartoes.jsx'
import ToastDownload from './components/ToastDownload.jsx'
import DrawerAnexos from './components/DrawerAnexos.jsx'
import { corDoStatus, anexosDaAtividade } from './lib/gestao.js'
import { baixarPdf, baixarMateriais } from './lib/download.js'
import { materiaisDaAtividade } from './marca.js'
import data from './mock-data.json'

// Gestão RI-501/RI-504 + Ajustes gerais RI-1036: cabeçalho da atividade — ícone e cor da disciplina (no Lab. de Redação,
// #cc8800 com o desenho novo), título, status e tipo
function CabecalhoGestao({ atividade, disciplina, onVoltar, onSetaVoltar, acoes }) {
  return (
    <header className="gestao-cabecalho">
      <BreadcrumbVoltar onVoltar={onSetaVoltar}>
        <nav className="disc-breadcrumb" aria-label="Breadcrumb">
          <button type="button" className="disc-breadcrumb__link" onClick={onVoltar}>Atividades</button>
          <Chevron size={16} dir="right" />
          {/* PAD-502: o segundo item é só o texto da página atual */}
          <span className="disc-breadcrumb__atual">Gerenciar atividade</span>
        </nav>
      </BreadcrumbVoltar>
      <div className="gestao-titulo">
        <span className="disc-icone" style={{ background: disciplina.corIcone }}>
          <DisciplinaIcone nome={disciplina.icone} size={24} />
        </span>
        <div className="gestao-titulo__texto">
          <h1 title={atividade.nome}>{atividade.nome}</h1>
          <div className="gestao-info">
            {/* Ajustes Gestão cartões RI-1708: "Em andamento" com pendência aparece como "Cartões pendentes" (laranja) */}
            <span className={`gestao-status gestao-status--${corDoStatus(rotuloDoStatus(atividade))}`}>
              <i className="gestao-status__ponto" />{rotuloDoStatus(atividade)}
            </span>
            <span className="gestao-tipo"><TagIcone />{atividade.tipo}</span>
          </div>
        </div>
      </div>
      {acoes}
    </header>
  )
}

// Gestão RI-503 + rodada 2 RI-2602: "Turmas" ativo; "Atividades" só quando aberta pelo Hub de Atividades (RI-804)
export default function Tela006Gestao({ menuAtivo = 'Turmas', turmaId, disciplinaId, cadernoNome, capituloNome, atividadeNome, onVoltar, onSetaVoltar, onAbrirProposta, onAbrirAplicar, onAbrirCorrigir }) {
  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  // RI-514: o mesmo toast da TELA-005 (um novo download substitui o atual)
  const [toast, setToast] = useState(null)
  // Ajustes Gestão cartões RI-1701/PAD-1705: a aba não vai para a rota; a Gestão sempre abre em "Resumo"
  const [aba, setAba] = useState('resumo')
  // Ajustes Gestão cartões RI-1706: o drawer único (TELA-008) volta a abrir aqui, pelo "Enviar" do card "Redações"; ao
  // fechar, o foco volta ao "Enviar" e `versao` relê a atividade depois do envio (a aba continua a mesma)
  const envio = useEnvioCartoes({ turmaId, disciplinaId, onToast: setToast })
  const atividade = useMemo(
    () => (turma && disciplina ? buscarAtividade(turma, disciplina, cadernoNome, capituloNome, atividadeNome) : null),
    [turma, disciplina, cadernoNome, capituloNome, atividadeNome, envio.versao],
  )
  // Ajustes Gestão anexos RI-1603/RI-1607: drawer "Anexos" (TELA-012); ao fechar, o foco volta ao card de anexos
  const [anexosAberto, setAnexosAberto] = useState(false)
  const cardAnexos = useRef(null)
  if (!atividade) return null // RI-501: rota inválida não prevista (PAD-509)

  const anexos = anexosDaAtividade(atividade)
  const fecharAnexos = () => {
    setAnexosAberto(false)
    window.setTimeout(() => cardAnexos.current?.focus(), 0)
  }
  // RI-1606: com material real baixa o PDF (ou o zip); sem, só o toast (PAD-1607). O drawer continua aberto
  const baixarAnexo = (a) => {
    if (a.url) baixarPdf(a)
    setToast({ id: Date.now(), arquivo: a.rotulo })
  }
  const baixarTudo = () => {
    const materiais = materiaisDaAtividade(atividade.nome)
    if (materiais) baixarMateriais(atividade.nome, materiais)
    setToast({ id: Date.now(), arquivo: 'Materiais da proposta' })
  }

  return (
    <div className="tela" data-tela="TELA-006">
      <MenuLateral ativo={menuAtivo} />
      <BarraSuperior />
      <ToastDownload toast={toast} onFechar={() => setToast(null)} />
      <main className="gestao">
        <div className="gestao-coluna">
          <CabecalhoGestao
            atividade={atividade}
            disciplina={disciplina}
            onVoltar={onVoltar}
            onSetaVoltar={onSetaVoltar}
            acoes={(
              <AcoesGestao
                onProposta={onAbrirProposta}
                onAplicar={onAbrirAplicar}
                onBaixarCartoes={() => setToast({ id: Date.now(), arquivo: 'Cartões resposta' })}
              />
            )}
          />
        </div>
        <AbasGestao aba={aba} onAba={setAba} />
        <div className="gestao-coluna gestao-coluna--resumo">
          {aba === 'resumo' ? (
            <ResumoGestao
              atividade={atividade}
              turma={turma}
              onAplicar={onAbrirAplicar}
              onCorrigir={onAbrirCorrigir}
              onAbrirAnexos={() => setAnexosAberto(true)}
              refAnexos={cardAnexos}
            />
          ) : (
            <CartoesGestao atividade={atividade} turma={turma} onAplicar={onAbrirAplicar} onEnviar={() => envio.abrir(atividade)} />
          )}
        </div>
      </main>
      {envio.drawer}
      {anexosAberto && <DrawerAnexos anexos={anexos} onBaixar={baixarAnexo} onBaixarTudo={baixarTudo} onFechar={fecharAnexos} />}
    </div>
  )
}
