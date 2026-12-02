import { Eye, EyeOff, Dots, CalendarioIcone, GraficoBarras, TipoIcone } from './Icons.jsx'
import MenuMaisAcoes from './MenuMaisAcoes.jsx'
import TileConteudo, { Cadeado } from './TileConteudo.jsx'

const DICA_ESTADO = {
  visivel: 'Os estudantes podem acessar esse conteúdo',
  oculto: 'Este conteúdo não é exibido para os estudantes',
  exclusivo: 'Este conteúdo é visível apenas para professores',
}

// RI-2305: o olho alterna Visível/Oculto (dica "Ocultar" ou "Exibir")
function BotaoVisibilidade({ visivel, onAlternar }) {
  const dica = visivel ? 'Ocultar' : 'Exibir'
  return (
    <button type="button" className="capitulo-acao capitulo-acao--botao" onClick={onAlternar} aria-label={dica}>
      <Eye size={20} />
      <span className="dica dica--acao" role="tooltip">{dica}</span>
    </button>
  )
}

const abrirPeloCorpo = (onAbrir) => (evento) => {
  if (!evento.target.closest('.capitulo-card__acoes')) onAbrir()
}

// Rodada 2 RI-2305 (Capitulo.dc.html): tile do tipo, título (uma linha, reticências, dica), tipo, "Visível para a turma" ou
// "Oculto para a turma" (+ período) e 4 ações: calendário (Agendar), olho, gráfico (Desempenho, estático) e "…" (Mais opções).
// RI-2306: só a proposta de redação abre a TELA-005 (`onAbrir`); nos outros tipos calendário e "…" são estáticos.
// `exclusivo`: item do caderno só para o professor (cadeado, ações desabilitadas)
export default function CardAtividade({
  atividade, tipo, tile = null, disciplina, visivel, vigencia = null, exclusivo = false,
  onAlternarVisibilidade, href, onAbrir, onAcao, menuAberto, onMenu, destacado = false,
}) {
  const estado = exclusivo ? 'exclusivo' : visivel ? 'visivel' : 'oculto'
  return (
    <article
      className={`capitulo-card cap2-item${onAbrir ? ' capitulo-card--clicavel' : ''}${destacado ? ' capitulo-card--destaque' : ''}${estado === 'oculto' ? ' cap2-item--oculto' : ''}`}
      data-atividade={atividade.id}
      data-visivel={estado === 'visivel' ? 'sim' : estado === 'oculto' ? 'nao' : undefined}
      onClick={onAbrir ? abrirPeloCorpo(onAbrir) : undefined}
    >
      <div className="cap2-item__topo">
        {exclusivo ? <TileConteudo tipo="livro" /> : tile
          ? <TileConteudo tipo={tile} />
          : <span className="cap2-tile" style={{ background: disciplina.cor, color: disciplina.corIcone }}><TipoIcone tipo={atividade.tipo} size={20} /></span>}
        <span className="cap2-item__texto">
          <span className="cap2-item__titulo" title={atividade.nome}>
            {/* RI-2306: nas propostas de redação o título é um link (Tab + Enter abrem a TELA-005) */}
            {onAbrir ? <a href={href} onClick={(e) => { e.preventDefault(); e.stopPropagation(); onAbrir() }}>{atividade.nome}</a> : atividade.nome}
          </span>
          <span className="cap2-item__tipo">{tipo}</span>
        </span>
      </div>
      <div className="cap2-item__rodape">
        <span className="cap2-item__info">
          <span className={`cap2-estado cap2-estado--${estado}`}>
            {estado === 'exclusivo' ? <Cadeado /> : estado === 'oculto' ? <EyeOff size={18} /> : <Eye size={18} />}
            {estado === 'exclusivo' ? 'Exclusivo do professor' : estado === 'oculto' ? 'Oculto para a turma' : 'Visível para a turma'}
            <span className="dica dica--estado" role="tooltip">{DICA_ESTADO[estado]}</span>
          </span>
          {vigencia && !exclusivo && (
            <span className="cap2-item__vigencia"><span className="cap2-item__separador" aria-hidden="true" /><CalendarioIcone size={18} />{vigencia}</span>
          )}
        </span>
        <div className="capitulo-card__acoes">
          {exclusivo ? (
            [CalendarioIcone, Eye, GraficoBarras, Dots].map((Icone, i) => <span key={i} className="capitulo-acao cap2-acao--off" aria-disabled="true"><Icone size={18} /></span>)
          ) : (
            <>
              {onAcao ? (
                <button type="button" className="capitulo-acao capitulo-acao--botao" onClick={() => onAcao('aplicar')} aria-label="Agendar">
                  <CalendarioIcone />
                  <span className="dica dica--acao" role="tooltip">Agendar</span>
                </button>
              ) : (
                <span className="capitulo-acao capitulo-acao--estatica capitulo-acao--dica"><CalendarioIcone /><span className="dica dica--acao" role="tooltip">Agendar</span></span>
              )}
              <BotaoVisibilidade visivel={visivel} onAlternar={onAlternarVisibilidade} />
              <span className="capitulo-acao capitulo-acao--estatica capitulo-acao--dica">
                <GraficoBarras />
                <span className="dica dica--acao" role="tooltip">Desempenho</span>
              </span>
              {onAcao ? (
                <MenuMaisAcoes
                  atividade={atividade}
                  aberto={menuAberto}
                  onAlternar={() => onMenu(!menuAberto)}
                  onFechar={() => onMenu(false)}
                  onEscolher={onAcao}
                  botaoClasse="capitulo-acao capitulo-acao--botao"
                  rotulo="Mais opções"
                  dica
                />
              ) : (
                <span className="capitulo-acao capitulo-acao--estatica capitulo-acao--dica"><Dots /><span className="dica dica--acao" role="tooltip">Mais opções</span></span>
              )}
            </>
          )}
        </div>
      </div>
    </article>
  )
}
