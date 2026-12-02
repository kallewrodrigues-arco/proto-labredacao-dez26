import { useMemo, useRef, useState } from 'react'
import { ArrowLeft, Chevron, CorrIcone, IaIcone } from './components/Icons.jsx'
import ToastDownload from './components/ToastDownload.jsx'
import { buscarAtividade } from './lib/atividade.js'
import { registrarEnvioNotas } from './lib/aplicacoes.js'
import redacao from './assets/correcao-redacao.png'
import data from './mock-data.json'

// RI-909/PAD-906: nota fixa por competência — o chip selecionado (com o ícone de IA) soma os 880 da nota final
const COMPETENCIAS = [
  { codigo: 'C1', nome: 'Dominar a escrita formal', cor: '#8829cc', nota: '160' },
  { codigo: 'C2', nome: 'Compreender o tema', cor: '#e52d7a', nota: '200' },
  { codigo: 'C3', nome: 'Interpretar e organizar ideias', cor: '#ff791a', nota: '160' },
  { codigo: 'C4', nome: 'Dominar a argumentação', cor: '#12b2a5', nota: '200' },
  { codigo: 'C5', nome: 'Propor solução respeitosa', cor: '#2952cc', nota: '160' },
]
const NOTAS = ['40', '80', '120', '160', '200', 'Zero']
const DEVOLUTIVA = "O texto usa bem a norma padrão, mas há deslizes como 'cujas as condições precários'. Esses erros pontuais afetam um pouco a clareza."

// RI-905: "Enviar notas" (funcional) em "Em andamento" e "Aguardando correção"; "Ver relatórios" (estático) em "Finalizada"
function BotaoDoTopo({ status, onEnviar }) {
  if (status === 'Finalizada') {
    return <span className="corr-botao corr-botao--secundario">Ver relatórios <CorrIcone nome="chevron" size={16} /></span>
  }
  return <button type="button" className="corr-botao corr-botao--primario" onClick={onEnviar}>Enviar notas</button>
}

// RI-904: barra de 56 px — seta, título e "Salvo às 15h03" à esquerda; ajuda, avaliação (estáticos) e o botão à direita
function BarraCorrecao({ status, onVoltar, onEnviar, tituloRef }) {
  return (
    <header className="corr-barra">
      <button type="button" className="corr-barra__voltar" onClick={onVoltar} aria-label="Voltar">
        <ArrowLeft />
      </button>
      <h1 className="corr-barra__titulo" ref={tituloRef} tabIndex={-1}>
        Correção de redação <span>Salvo às 15h03</span>
      </h1>
      <div className="corr-barra__acoes">
        <span className="corr-icone-barra"><CorrIcone nome="ajuda" /></span>
        <span className="corr-icone-barra"><CorrIcone nome="avaliacao" /></span>
        <BotaoDoTopo status={status} onEnviar={onEnviar} />
      </div>
    </header>
  )
}

// RI-907: barra do estudante, estática; N = estudantes da turma (PAD-902)
function BarraEstudante({ total }) {
  return (
    <div className="corr-estudante">
      <span className="corr-chip"><span className="corr-avatar">I</span>Isadora P.</span>
      <div className="corr-estudante__paginacao">
        <span>1 de {total}</span>
        <span className="corr-seta"><CorrIcone nome="seta-esquerda" size={16} /></span>
        <span className="corr-seta"><CorrIcone nome="seta-direita" size={16} /></span>
      </div>
    </div>
  )
}

// RI-909: caixa de competência — tudo estático
function Competencia({ c }) {
  return (
    <section className="corr-competencia">
      <div className="corr-competencia__titulo">
        <span className="corr-competencia__tag">
          <span className="corr-competencia__codigo" style={{ color: c.cor }}><CorrIcone nome="competencia" size={16} /></span>
          {c.codigo}
        </span>
        <h2>{c.nome}</h2>
        <span className="corr-competencia__seta"><CorrIcone nome="chevron" size={16} /></span>
      </div>
      <div className="corr-notas">
        {NOTAS.map((n) => (n === c.nota
          ? <span key={n} className="corr-nota corr-nota--ia"><IaIcone size={16} /><span>{n}</span></span>
          : <span key={n} className="corr-nota">{n}</span>))}
      </div>
      <div className="corr-devolutiva">
        <div className="corr-devolutiva__corpo">
          <div className="corr-devolutiva__ia"><IaIcone size={20} /><i /></div>
          <div className="corr-devolutiva__texto">
            <strong>Devolutiva</strong>
            <p>{DEVOLUTIVA}</p>
          </div>
        </div>
        <div className="corr-devolutiva__acoes">
          <span className="corr-devolutiva__analise">Mostrar análise completa</span>
          <span className="corr-icone-acao"><CorrIcone nome="editar" /></span>
          <span className="corr-icone-acao"><CorrIcone nome="lixeira" /></span>
        </div>
      </div>
    </section>
  )
}

// RI-909/RI-910: painel lateral de 356 px — abas fixas e conteúdo da aba "Nota" com rolagem própria
function PainelNota() {
  return (
    <aside className="corr-painel">
      <div className="corr-abas">
        <span className="corr-aba corr-aba--ativa">Nota</span>
        <span className="corr-aba">Comentários</span>
      </div>
      <div className="corr-painel__conteudo">
        <div className="corr-nota-final">
          <span className="corr-nota-final__rotulo">Nota final</span>
          <p><strong>880</strong><span>/1.000</span></p>
          <div className="corr-progresso"><span style={{ width: '88%' }} /></div>
        </div>
        <div className="corr-competencias">
          {COMPETENCIAS.map((c) => <Competencia key={c.codigo} c={c} />)}
        </div>
        <div className="corr-anular">
          <div className="corr-anular__caixa">
            <span>Anular ou zerar redação</span>
            <span className="corr-chip corr-chip--motivo">Escolher motivo <Chevron size={16} dir="down" /></span>
          </div>
        </div>
      </div>
    </aside>
  )
}

// Correção de redação RI-903: tela imersiva, sem Shell
export default function Tela010Correcao({ turmaId, disciplinaId, cadernoNome, capituloNome, atividadeNome, onVoltar }) {
  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  // RI-906: `versao` refaz a leitura da atividade depois que o envio de notas é registrado
  const [versao, setVersao] = useState(0)
  const atividade = useMemo(
    () => (turma && disciplina ? buscarAtividade(turma, disciplina, cadernoNome, capituloNome, atividadeNome) : null),
    [turma, disciplina, cadernoNome, capituloNome, atividadeNome, versao],
  )
  const [toast, setToast] = useState(null)
  const tituloRef = useRef(null)
  if (!atividade) return null // PAD-912: rota inválida não prevista

  // RI-906: sem validação nem confirmação; o status muda só pelo registro (RI-913). RI-911: o botão some e o foco
  // fica na barra. Ajustes gerais RI-1039: o toast usa o ícone de sucesso (check)
  const enviarNotas = () => {
    registrarEnvioNotas({ turmaId, disciplinaId, ordem: atividade.ordem })
    setVersao((v) => v + 1)
    setToast({ id: Date.now(), titulo: 'Notas enviadas', arquivo: 'As notas foram enviadas aos estudantes.', icone: 'sucesso' })
    tituloRef.current?.focus()
  }

  return (
    <div className="tela-correcao" data-tela="TELA-010">
      <BarraCorrecao status={atividade.status} onVoltar={onVoltar} onEnviar={enviarNotas} tituloRef={tituloRef} />
      <ToastDownload toast={toast} onFechar={() => setToast(null)} />
      <div className="corr-corpo">
        <main className="corr-principal">
          <BarraEstudante total={turma.estudantes} />
          <div className="corr-redacao">
            {/* RI-908/PAD-903: a mesma redação, com as marcações, exportada do Figma (.view-redacao, 2x) */}
            <img src={redacao} alt="Redação manuscrita de Isadora P., com marcações de correção" width="932" height="800" draggable={false} />
          </div>
        </main>
        <PainelNota />
      </div>
    </div>
  )
}
