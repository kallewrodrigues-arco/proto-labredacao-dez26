import { Chevron, Dots, ComputerFile, ImpressoraIcone, Ico, TipoAtividadeIcone } from './Icons.jsx'
import { AjudaAplicacao } from './TabelaAtividades.jsx'
import { textoAplicacao, textoTurmas } from '../lib/hubAtividades.js'
import pessoas from '../assets/icons/pessoas.svg'

// RI-816: cores do status no hub (como no Figma) — "Agendada" é azul aqui (PAD-805)
const COR_ROTULO = {
  Criada: 'info', 'Não agendada': 'info', Agendada: 'info', 'Em andamento': 'info',
  'Cartões pendentes': 'aviso', 'Para corrigir': 'aviso', Finalizada: 'sucesso',
}

// RI-815/RI-827 (v2.0): 3 colunas, sem "Docente"; larguras do Figma em 946 px: 523 / 248 / 131 / 44
const COLUNAS = [
  { chave: 'nome', titulo: 'Nome da atividade' },
  { chave: 'aplicacao', titulo: 'Aplicação', ajuda: true },
  { chave: 'status', titulo: 'Status' },
]

// RI-817: ícone do tipo de aplicação (computador, impressora; propostas de redação usam o computer-paper, PAD-808)
function IconeAplicacao({ tipo }) {
  if (tipo === 'impressa') return <ImpressoraIcone />
  return <ComputerFile size={16} />
}

function Aplicacao({ atividade }) {
  if (!atividade.inicio) return <span className="hub-aplicacao hub-aplicacao--vazia">Não agendada</span>
  return (
    <span className="hub-aplicacao">
      <span className="hub-aplicacao__linha"><IconeAplicacao tipo={atividade.aplicacao} />{textoAplicacao(atividade)}</span>
      <span className="hub-aplicacao__linha"><Ico src={pessoas} size={16} />{textoTurmas(atividade)}</span>
    </span>
  )
}

// RI-821: só a linha de proposta de redação (com `href`) é funcional — cursor de mão, hover, Tab, Enter e Espaço
function Linha({ atividade, onAbrir }) {
  const funcional = Boolean(atividade.href)
  const propsFuncional = funcional ? {
    tabIndex: 0,
    onClick: () => onAbrir(atividade.href),
    onKeyDown: (e) => {
      if (e.target !== e.currentTarget) return
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAbrir(atividade.href) }
    },
  } : {}
  return (
    <tr className={funcional ? 'hub-linha hub-linha--clicavel' : 'hub-linha'} data-n={atividade.n} {...propsFuncional}>
      <td>
        <div className="tabela-nome">
          <TipoAtividadeIcone tipo={atividade.tipo} />
          <div>
            <strong title={atividade.nome}>{atividade.nome}</strong>
            <span>{atividade.subtitulo}</span>
          </div>
        </div>
      </td>
      <td><Aplicacao atividade={atividade} /></td>
      <td>
        <div className="hub-status">
          <span className={`hub-status__rotulo hub-status__rotulo--${COR_ROTULO[atividade.rotulo]}`}>
            <i className={`ponto ponto--${COR_ROTULO[atividade.rotulo]}`} />
            <span>{atividade.rotulo}</span>
            {atividade.chip && <span className="hub-chip">{atividade.chip}</span>}
          </span>
          {atividade.tag && <span className="hub-tag">{atividade.tag}</span>}
        </div>
      </td>
      <td><span className="hub-mais"><Dots /></span></td>
    </tr>
  )
}

export default function TabelaHubAtividades({ atividades, ordenacao, onOrdenar, onAbrir }) {
  return (
    <table className="tabela-atividades tabela-hub">
      <colgroup>
        <col />
        <col className="tabela-col--aplicacao" />
        <col className="tabela-col--status" />
        <col className="tabela-col--mais" />
      </colgroup>
      <thead>
        <tr>
          {COLUNAS.map((col) => {
            const ativa = ordenacao?.coluna === col.chave
            return (
              <th key={col.chave} scope="col" aria-sort={ativa ? (ordenacao.direcao === 'asc' ? 'ascending' : 'descending') : undefined}>
                <span className="tabela-cabecalho">
                  <button type="button" className="tabela-ordenar" onClick={() => onOrdenar(col.chave)}>
                    {col.titulo}
                    {ativa && <Chevron size={14} dir={ordenacao.direcao === 'asc' ? 'up' : 'down'} />}
                  </button>
                  {col.ajuda && <AjudaAplicacao />}
                </span>
              </th>
            )
          })}
          <th scope="col" aria-hidden="true" />
        </tr>
      </thead>
      <tbody>
        {atividades.map((a) => <Linha key={a.n} atividade={a} onAbrir={onAbrir} />)}
      </tbody>
    </table>
  )
}
