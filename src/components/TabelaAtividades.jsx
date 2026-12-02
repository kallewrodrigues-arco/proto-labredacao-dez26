import { useState } from 'react'
import { Chevron, Dots, Search, AtividadeIcone, HelpCircle, StatusIcone, DisciplinaIcone } from './Icons.jsx'
import { formatarAplicacao, rotuloDoStatus, TIPO_REDACAO } from '../lib/disciplina.js'
import { abreProposta } from '../lib/atividade.js'
import MenuMaisAcoes from './MenuMaisAcoes.jsx'

// RI-119 / EST-102
export function SemResultadoAtividades({ onLimpar }) {
  return (
    <div className="vazio">
      <span className="vazio__icone"><Search size={32} /></span>
      <h2>Nenhuma atividade encontrada</h2>
      <p>Tente buscar por outro nome ou ajustar os filtros.</p>
      <button type="button" className="btn btn--primario" onClick={onLimpar}>Limpar filtros</button>
    </div>
  )
}

// RI-115: seis cards de exibição, nesta ordem. Tematização: as cores de status não mudam com a marca (`--status-info`)
const CARDS_STATUS = [
  { chave: 'Todas', label: 'Todas', cor: 'var(--status-info)' }, // TELA-014 RI-2006: só onde `chaves` pede
  { chave: 'cartoesPendentes', label: 'Cartões pendentes', cor: 'var(--aviso-icone)' },
  { chave: 'paraCorrigir', label: 'Para corrigir', cor: 'var(--aviso-icone)' },
  { chave: 'Criadas', label: 'Criadas', cor: 'var(--status-info)' },
  { chave: 'Agendadas', label: 'Agendadas', cor: 'var(--status-info)' },
  { chave: 'Em andamento', label: 'Em andamento', cor: 'var(--status-info)' },
  { chave: 'Finalizadas', label: 'Finalizadas', cor: 'var(--sucesso)' },
]

// Hub de Atividades RI-814: variante `hub` — 104 px de altura, número de 28 px e rótulo na cor do card
const COR_TEXTO_HUB = { Todas: '#0f5384', cartoesPendentes: '#a05100', paraCorrigir: '#a05100', Criadas: '#0f5384', Agendadas: '#0f5384', 'Em andamento': '#0f5384', Finalizadas: '#0c7742' }

// Ajustes agendamento RI-1509: `semCriadas` (aba Atividades da TELA-002) tira o card "Criadas" — 5 cards de larguras iguais
// Ajustes de interação RI-1906/RI-1909: cada card é um botão de filtro (um por vez; clicar de novo desmarca), com
// `aria-pressed`. Os números não mudam com a seleção (vêm de `valores`, calculados sem o card)
// TELA-014 RI-2006: `chaves` escolhe os cards e a ordem; "Todas" fica selecionado quando nenhum outro está (`selecionado` null)
// Hub de Atividades RI-814 (v2.1, PAD-829): com `desabilitarZero`, o card com contagem 0 fica desabilitado (sem clique,
// fora do Tab, `aria-disabled`)
export function CardsStatus({ valores, variante, semCriadas = false, selecionado = null, onSelecionar, chaves = null, somenteExibicao = false, desabilitarZero = false }) {
  const padrao = CARDS_STATUS.filter((c) => c.chave !== 'Todas' && !(semCriadas && c.chave === 'Criadas'))
  const cards = chaves ? chaves.map((ch) => CARDS_STATUS.find((c) => c.chave === ch)) : padrao
  return (
    <div className={`status-cards${variante === 'hub' ? ' status-cards--hub' : ''}`}>
      {cards.map(({ chave, label, cor }) => somenteExibicao ? (
        // Rodada 2 RI-2201: cards só de exibição (sem foco, sem clique)
        <div key={chave} className="status-card status-card--estatico">
          <span className="status-card__topo">
            <span className="status-card__icone" style={{ color: cor }}><StatusIcone nome={label} /></span>
            {label}
          </span>
          <strong>{valores[chave]}</strong>
        </div>
      ) : desabilitarZero && valores[chave] === 0 ? (
        <button key={chave} type="button" className="status-card status-card--desabilitado" disabled aria-disabled="true">
          <span className="status-card__topo">
            <span className="status-card__icone"><StatusIcone nome={label} /></span>
            {label}
          </span>
          <strong>{valores[chave]}</strong>
        </button>
      ) : (
        <button
          key={chave}
          type="button"
          className={`status-card${(chave === 'Todas' ? selecionado === null : selecionado === chave) ? ' status-card--selecionado' : ''}`}
          aria-pressed={chave === 'Todas' ? selecionado === null : selecionado === chave}
          onClick={() => onSelecionar(chave === 'Todas' || selecionado === chave ? null : chave)}
        >
          <span className="status-card__topo" style={variante === 'hub' ? { color: COR_TEXTO_HUB[chave] } : undefined}>
            <span className="status-card__icone" style={{ color: cor }}><StatusIcone nome={label} /></span>
            {label}
          </span>
          <strong>{valores[chave]}</strong>
        </button>
      ))}
    </div>
  )
}

// RI-116: avatar simulado — mostra o nome completo ao passar o mouse ou focar
export function AvatarDocente({ nome }) {
  const [visivel, setVisivel] = useState(false)
  if (!nome) return <span className="tabela-avatar tabela-avatar--vazio">—</span>
  return (
    <span
      className="tabela-avatar"
      tabIndex={0}
      onMouseEnter={() => setVisivel(true)}
      onMouseLeave={() => setVisivel(false)}
      onFocus={() => setVisivel(true)}
      onBlur={() => setVisivel(false)}
    >
      {nome.trim().charAt(0)}
      {visivel && <span className="dica dica--centro" role="tooltip">{nome}</span>}
    </span>
  )
}

// RI-116: dica do "?" — simulada, texto neutro (PAD-116)
export function AjudaAplicacao() {
  const [visivel, setVisivel] = useState(false)
  return (
    <span
      className="tabela-ajuda"
      tabIndex={0}
      onMouseEnter={() => setVisivel(true)}
      onMouseLeave={() => setVisivel(false)}
      onFocus={() => setVisivel(true)}
      onBlur={() => setVisivel(false)}
    >
      <HelpCircle />
      {visivel && (
        <span className="dica" role="tooltip">Período em que a atividade fica disponível para os estudantes</span>
      )}
    </span>
  )
}

const STATUS_COR = { Criada: 'info', 'Não agendada': 'info', Agendada: 'sucesso', 'Em andamento': 'info', 'Cartões pendentes': 'aviso', 'Aguardando correção': 'aviso', Finalizada: 'sucesso' }

const COLUNAS = [
  { chave: 'nome', titulo: 'Nome da atividade' },
  { chave: 'docente', titulo: 'Docente' },
  { chave: 'aplicacao', titulo: 'Agendamento', ajuda: true },
  { chave: 'status', titulo: 'Status' },
]

// Ajustes gerais RI-1015: avatar, "?" e "..." (com o menu) não abrem a proposta
const FORA_DA_LINHA = '.tabela-avatar, .tabela-ajuda, [data-menu]'

// Ajustes gerais RI-1014/RI-1015 (PAD-1003): nas linhas do Laboratório de Redação, a linha abre a TELA-005 (clique,
// Enter ou Espaço) e o "..." abre o menu "Mais ações"; nas outras disciplinas a linha e o "..." seguem estáticos.
// `menuAberto` (id da atividade) fica no pai: só um menu aberto por vez
export default function TabelaAtividades({ atividades, disciplina, ordenacao, onOrdenar, onAbrirLinha, onAcao, menuAberto, onMenu }) {
  return (
    <table className="tabela-atividades">
      <colgroup>
        <col />
        <col className="tabela-col--docente" />
        <col className="tabela-col--aplicacao" />
        <col className="tabela-col--status" />
        <col className="tabela-col--mais" />
      </colgroup>
      <thead>
        <tr>
          {COLUNAS.map((col) => {
            const ativa = ordenacao?.coluna === col.chave
            return (
              <th key={col.chave} scope="col">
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
        {atividades.map((a) => {
          const funcional = abreProposta(a)
          const eventosLinha = funcional ? {
            className: 'tabela-linha--clicavel',
            tabIndex: 0,
            onClick: (e) => { if (!e.target.closest(FORA_DA_LINHA)) onAbrirLinha(a) },
            onKeyDown: (e) => {
              if (e.target !== e.currentTarget || (e.key !== 'Enter' && e.key !== ' ')) return
              e.preventDefault()
              onAbrirLinha(a)
            },
          } : {}
          return (
            <tr key={a.id} {...eventosLinha}>
              <td>
                <div className="tabela-nome">
                  {/* Laboratório: ícone e cores da disciplina (como no card da matéria); nas outras, o ícone de atividade */}
                  {a.tipo === TIPO_REDACAO && disciplina
                    ? <span className="tabela-nome__icone tabela-nome__icone--disciplina" style={{ background: disciplina.cor, color: disciplina.corIcone }}><DisciplinaIcone nome={disciplina.icone} size={20} /></span>
                    : <span className="tabela-nome__icone"><AtividadeIcone /></span>}
                  {/* Ajustes gerais RI-1012: uma linha, com "…" e o nome completo na dica nativa */}
                  <div className="tabela-nome__texto">
                    <strong title={a.nome}>{a.nome}</strong>
                    <span>{a.subtitulo}</span>
                  </div>
                </div>
              </td>
              <td><AvatarDocente nome={a.docente} /></td>
              <td>{formatarAplicacao(a)}</td>
              <td>
                <span className="tabela-status">
                  <i className={`ponto ponto--${STATUS_COR[rotuloDoStatus(a)]}`} /> {rotuloDoStatus(a)}
                </span>
              </td>
              <td>
                {funcional ? (
                  <MenuMaisAcoes
                    atividade={a}
                    aberto={menuAberto === a.id}
                    onAlternar={() => onMenu(menuAberto === a.id ? null : a.id)}
                    onFechar={() => onMenu(null)}
                    onEscolher={(id) => onAcao(id, a)}
                    botaoClasse="tabela-mais tabela-mais--botao"
                    fixo
                    dica={false}
                  />
                ) : (
                  <span className="tabela-mais"><Dots /></span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
