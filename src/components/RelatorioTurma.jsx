import { Chevron, DownloadIcone, RelIcone, Search } from './Icons.jsx'
import {
  COMPETENCIAS, DESEMPENHO_MEDIO, GRAFICO, LINHAS_ESTUDANTES, ITENS_POR_PAGINA_RELATORIO,
  etiquetaDaNota, participacao, formatarMilhar,
} from '../lib/relatorio.js'

// TELA-011 — Relatório da turma (Ajustes gerais RI-1025 a RI-1029, Figma 6364:83159 e 6360:76225). Só o
// "Baixar relatório" responde; todo o resto é estático (sem hover, sem cursor de clique e fora do Tab, RI-1029)

const ICONE_ETIQUETA = { sucesso: 'award', aviso: 'alert-circle', erro: 'alert-triangle' }

function Barra({ percentual }) {
  return <span className="rel-barra"><span style={{ width: `${percentual}%` }} /></span>
}

// RI-1026: "Participação" e "Desempenho médio"
function CardsResumo({ turma }) {
  const { total, participaram, percentual } = participacao(turma)
  return (
    <div className="rel-resumo">
      <section className="rel-card">
        <h3>Participação</h3>
        <p className="rel-numero"><strong>{percentual}%</strong></p>
        <Barra percentual={percentual} />
        <p className="rel-legenda"><b>{participaram} de {total}</b> estudantes participaram</p>
      </section>
      <section className="rel-card">
        <h3>Desempenho médio</h3>
        <p className="rel-numero"><strong>{DESEMPENHO_MEDIO}</strong> <span>/ 1.000</span></p>
        <Barra percentual={DESEMPENHO_MEDIO / 10} />
        <p className="rel-legenda">Desempenho médio dos estudantes</p>
      </section>
    </div>
  )
}

// RI-1027: cinco cards, um por competência, com a etiqueta pela nota
function Competencias() {
  return (
    <section className="rel-capitulo">
      <h2>Resultado por competência</h2>
      <div className="rel-competencias">
        {COMPETENCIAS.map((c) => {
          const etiqueta = etiquetaDaNota(c.nota)
          return (
            <div key={c.codigo} className="rel-card rel-competencia">
              <span className="rel-tag">{c.codigo}</span>
              <h3>{c.nome}</h3>
              <p className="rel-numero rel-numero--24"><strong>{c.nota}</strong> <span>/ 200</span></p>
              <span className={`rel-etiqueta rel-etiqueta--${etiqueta.tom}`}>
                <RelIcone nome={ICONE_ETIQUETA[etiqueta.tom]} />{etiqueta.texto}
              </span>
            </div>
          )
        })}
      </div>
    </section>
  )
}

// RI-1028: gráfico feito com os dados (SVG, sem biblioteca) — 7 barras verdes e a linha âmbar do simulado
const G = { largura: 1056, altura: 260, esquerda: 44, direita: 16, topo: 20, base: 36 }
function Grafico() {
  const alturaUtil = G.altura - G.topo - G.base
  const larguraUtil = G.largura - G.esquerda - G.direita
  const passo = larguraUtil / GRAFICO.barras.length
  const x = (i) => G.esquerda + passo * (i + 0.5)
  const y = (v) => G.topo + alturaUtil * (1 - v / 1000)
  const [a, b] = GRAFICO.linha
  return (
    <section className="rel-card rel-grafico">
      <div className="rel-grafico__cabecalho">
        <div>
          <h3>Desempenho em redações ENEM</h3>
          <p>Média das notas finais em cada atividade</p>
        </div>
        <div className="rel-chips">
          <span className="rel-chip">Nota final <Chevron size={16} /></span>
          <span className="rel-chip">Atividade <Chevron size={16} /></span>
          <span className="rel-chip">Incluir simulados</span>
          <span className="rel-chip">2026 <Chevron size={16} /></span>
        </div>
      </div>
      <div className="rel-legenda-grafico">
        <span><i className="rel-quadrado rel-quadrado--verde" />Laboratório de redação</span>
        <span><i className="rel-quadrado rel-quadrado--ambar" />Redação do Simulado ENEM</span>
      </div>
      <svg className="rel-svg" viewBox={`0 0 ${G.largura} ${G.altura}`} role="img" aria-label="Gráfico de barras com a média das notas finais em cada atividade">
        {[0, 200, 400, 600, 800, 1000].map((v) => (
          <g key={v}>
            <line x1={G.esquerda} x2={G.largura - G.direita} y1={y(v)} y2={y(v)} className="rel-svg__grade" />
            <text x={G.esquerda - 12} y={y(v) + 4} textAnchor="end" className="rel-svg__eixo">{v}</text>
          </g>
        ))}
        {GRAFICO.barras.map((v, i) => (
          <g key={GRAFICO.datas[i]}>
            <rect x={x(i) - 15} y={y(v)} width="30" height={y(0) - y(v)} className="rel-svg__barra" />
            <text x={x(i)} y={G.altura - 10} textAnchor="middle" className="rel-svg__eixo">{GRAFICO.datas[i]}</text>
          </g>
        ))}
        <line x1={x(a.indice)} y1={y(a.valor)} x2={x(b.indice)} y2={y(b.valor)} className="rel-svg__linha" />
        {GRAFICO.linha.map((p) => (
          <g key={p.indice}>
            <circle cx={x(p.indice)} cy={y(p.valor)} r="4" className="rel-svg__ponto" />
            <text x={x(p.indice)} y={y(p.valor) - 10} textAnchor="middle" className="rel-svg__valor">{p.valor}</text>
          </g>
        ))}
      </svg>
    </section>
  )
}

// RI-1028: card "Estudantes" — busca, chip, tabela da página 1 e rodapé, tudo estático
function Estudantes({ turma }) {
  const paginas = Math.ceil(turma.estudantes / ITENS_POR_PAGINA_RELATORIO)
  return (
    <section className="rel-card rel-estudantes">
      <div className="rel-abas"><span className="rel-aba">Estudantes</span></div>
      <div className="rel-filtros">
        <span className="rel-busca"><Search size={20} />Buscar estudante ou turma</span>
        <span className="rel-ajuda"><RelIcone nome="info" size={20} />Média dos resultados em todas as atividades</span>
      </div>
      <span className="rel-chip rel-chip--turmas">Todas as turmas <Chevron size={16} /></span>
      <table className="rel-tabela">
        <thead>
          <tr>
            <th>Nome</th>
            <th><span className="rel-th">Nota final <RelIcone nome="arrow-down" size={20} /></span></th>
            {COMPETENCIAS.map((c) => <th key={c.codigo}><span className="rel-th">{c.codigo} <RelIcone nome="arrow-down" size={20} /></span></th>)}
          </tr>
        </thead>
        <tbody>
          {LINHAS_ESTUDANTES.map((e) => (
            <tr key={e.nome}>
              <td>
                <span className="rel-nome">{e.nome}</span>
                <span className="rel-turma">{turma.nome}</span>
              </td>
              <td>
                <span className="rel-final">
                  <span className="rel-final__barra">
                    <span style={{ width: `${e.final / 10}%` }} />
                    <i style={{ left: `${DESEMPENHO_MEDIO / 10}%` }} />
                  </span>
                  <b>{e.final}</b>
                </span>
              </td>
              {e.notas.map((n, i) => <td key={COMPETENCIAS[i].codigo}>{n}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
      <footer className="rel-rodape">
        <span className="rel-rodape__itens"><span className="rel-select">{ITENS_POR_PAGINA_RELATORIO} <Chevron size={16} /></span>itens por página</span>
        <span className="rel-paginas">
          <span className="rel-pag rel-pag--seta"><Chevron dir="left" /></span>
          {Array.from({ length: paginas }, (_, i) => (
            <span key={i} className={`rel-pag${i === 0 ? ' rel-pag--ativa' : ''}`}>{i + 1}</span>
          ))}
          <span className="rel-pag rel-pag--seta"><Chevron dir="right" /></span>
        </span>
      </footer>
    </section>
  )
}

// RI-1029: "Baixar relatório" mostra o toast de download ("Download iniciado" / "Relatório da turma")
export default function RelatorioTurma({ turma, onBaixar }) {
  return (
    <div className="rel" data-tela="TELA-011" data-estado="EST-1002">
      <header className="rel-cabecalho">
        <h2>Relatório da Turma</h2>
        <button type="button" className="btn btn--primario btn--44" onClick={() => onBaixar({ id: Date.now(), arquivo: 'Relatório da turma' })}>
          <DownloadIcone /> Baixar relatório
        </button>
      </header>
      <CardsResumo turma={turma} />
      <Competencias />
      <Grafico />
      <Estudantes turma={turma} />
    </div>
  )
}
