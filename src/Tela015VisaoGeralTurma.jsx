import { useMemo, useRef, useState } from 'react'
import LayoutTurma from './components/LayoutTurma.jsx'
import AtividadesFiltros from './components/AtividadesFiltros.jsx'
import { CardsStatus, SemResultadoAtividades } from './components/TabelaAtividades.jsx'
import Rodape from './components/Rodape.jsx'
import { Chevron, AtividadeIcone, DisciplinaIcone } from './components/Icons.jsx'
import { PERIODOS, ID_LAB, calcularCardsStatus, ordenarAtividades, rotuloDoStatus, visiveisNaAba } from './lib/disciplina.js'
import {
  atividadesDaTurma, opcoesDisciplinaTurma, opcoesTipoTurma, FILTROS_PADRAO_TURMA, ehPadraoTurma, filtrarAtividadesDaTurma,
} from './lib/turmaDetalhe.js'
import data from './mock-data.json'

const STATUS_COR = { Agendada: 'sucesso', 'Em andamento': 'info', 'Cartões pendentes': 'aviso', 'Aguardando correção': 'aviso', Finalizada: 'sucesso' }
const COLUNAS = [
  { chave: 'nome', titulo: 'Nome da atividade' },
  { chave: 'disciplina', titulo: 'Disciplina' },
  { chave: 'status', titulo: 'Status' },
]

// Rodada 2 RI-2201 (TELA-015): aba Atividades da turma. Estado local (a Visão geral reabre no padrão). Linha do Lab abre a
// Gestão; a das outras disciplinas é estática. `onAbrirLinha(atividade)` vem do App
export default function Tela015VisaoGeralTurma({ turmaId, onVoltarHub, onSetaVoltar, onAbrirLinha }) {
  const turma = data.turmas.find((t) => t.id === turmaId)
  const [busca, setBusca] = useState('')
  const [filtros, setFiltros] = useState(FILTROS_PADRAO_TURMA)
  const [ordenacao, setOrdenacao] = useState(null)
  const [limite, setLimite] = useState(10)
  const [pagina, setPagina] = useState(1)
  const topo = useRef(null)

  const visiveis = useMemo(() => visiveisNaAba(atividadesDaTurma(turma)), [turma])
  const filtradas = useMemo(() => filtrarAtividadesDaTurma(visiveis, busca, filtros), [visiveis, busca, filtros])
  const cards = useMemo(() => calcularCardsStatus(filtradas), [filtradas])
  const ordenadas = useMemo(() => ordenarAtividades(filtradas, ordenacao?.coluna, ordenacao?.direcao), [filtradas, ordenacao])
  const totalPaginas = Math.max(1, Math.ceil(ordenadas.length / limite))
  const pagina_ = Math.min(pagina, totalPaginas)
  const linhas = ordenadas.slice((pagina_ - 1) * limite, pagina_ * limite)

  const chips = useMemo(() => [
    { key: 'tipo', base: 'Tipo de atividade', opcoes: opcoesTipoTurma(), multi: true, icone: 'tipo' },
    { key: 'periodo', base: 'Período de aplicação', opcoes: PERIODOS, multi: false, icone: 'periodo' },
    { key: 'turma', base: 'Turma', estatico: true, icone: 'turma' },
    { key: 'disciplina', base: 'Disciplina', opcoes: opcoesDisciplinaTurma(), multi: true, icone: 'disciplina' },
  ], [])

  const rolar = () => topo.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  const limpar = () => { setBusca(''); setFiltros(FILTROS_PADRAO_TURMA); setOrdenacao(null); setPagina(1); rolar() }
  const ordenar = (coluna) => {
    setOrdenacao((atual) => (!atual || atual.coluna !== coluna ? { coluna, direcao: 'asc' } : atual.direcao === 'asc' ? { coluna, direcao: 'desc' } : null))
    setPagina(1)
  }

  if (!turma) return null
  return (
    <LayoutTurma turma={turma} onVoltarHub={onVoltarHub} onSetaVoltar={onSetaVoltar}>
      <nav className="turma-abas" role="tablist">
        <button type="button" role="tab" aria-selected="true" className="turma-aba turma-aba--ativa">
          Atividades <span className="turma-aba__n">{visiveis.length}</span>
        </button>
      </nav>

      <div ref={topo} className="turma-atividades" data-estado={filtradas.length === 0 ? 'EST-2105' : 'EST-2104'}>
        <AtividadesFiltros
          busca={busca}
          onBusca={(v) => { setBusca(v); setPagina(1) }}
          filtros={filtros}
          onAplicar={(p) => { setFiltros((f) => ({ ...f, ...p })); setPagina(1) }}
          onLimpar={limpar}
          limparDesabilitado={ehPadraoTurma(busca, filtros) && ordenacao === null}
          chipsTurma={chips}
        />
        <CardsStatus valores={cards} semCriadas somenteExibicao />
        {filtradas.length === 0 ? (
          <SemResultadoAtividades onLimpar={limpar} />
        ) : (
          <>
            <table className="tabela-atividades tabela-atividades--turma">
              <thead>
                <tr>
                  {COLUNAS.map((col) => {
                    const ativa = ordenacao?.coluna === col.chave
                    return (
                      <th key={col.chave} scope="col">
                        <span className="tabela-cabecalho">
                          <button type="button" className="tabela-ordenar" onClick={() => ordenar(col.chave)}>
                            {col.titulo}{ativa && <Chevron size={14} dir={ordenacao.direcao === 'asc' ? 'up' : 'down'} />}
                          </button>
                        </span>
                      </th>
                    )
                  })}
                </tr>
              </thead>
              <tbody>
                {linhas.map((a) => {
                  const funcional = a.disciplinaId === ID_LAB
                  const abrir = () => onAbrirLinha(a)
                  const evento = funcional ? {
                    className: 'tabela-linha--clicavel', tabIndex: 0, onClick: abrir,
                    onKeyDown: (e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrir() } },
                  } : {}
                  const rotulo = rotuloDoStatus(a)
                  return (
                    <tr key={a.chave} {...evento}>
                      <td>
                        <div className="tabela-nome">
                          {funcional
                            ? <span className="tabela-nome__icone tabela-nome__icone--disciplina" style={{ background: a.disciplinaCor, color: a.disciplinaCorIcone }}><DisciplinaIcone nome={a.disciplinaIcone} size={20} /></span>
                            : <span className="tabela-nome__icone"><AtividadeIcone /></span>}
                          <div className="tabela-nome__texto"><strong title={a.nome}>{a.nome}</strong><span>{a.subtitulo}</span></div>
                        </div>
                      </td>
                      <td>
                        <span className="turma-disciplina" style={{ background: a.disciplinaCor, color: a.disciplinaCorIcone }}>
                          <DisciplinaIcone nome={a.disciplinaIcone} size={16} /><span>{a.disciplinaNome}</span>
                        </span>
                      </td>
                      <td><span className="tabela-status"><i className={`ponto ponto--${STATUS_COR[rotulo] ?? 'info'}`} /> {rotulo}</span></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            <Rodape limite={limite} onLimite={(n) => { setLimite(n); setPagina(1) }} pagina={pagina_} total={totalPaginas} onPagina={(p) => { setPagina(p); rolar() }} />
          </>
        )}
      </div>
    </LayoutTurma>
  )
}
