import marca from '../marca.js'
import { Chevron, ComputerFile, Calendar, Student, Paperclip, Checklist } from './Icons.jsx'
import { varianteDoResumo, resumoDaAtividade } from '../lib/gestao.js'

// Caixa colorida de 32×32 com o ícone (Figma: Featured Icon)
const Caixa = ({ tom = 'azul', children }) => <span className={`gestao-caixa gestao-caixa--${tom}`}>{children}</span>

// Gestão RI-515: botões e setas dos cards são estáticos (sem hover, sem cursor de clique, fora do Tab)
const Seta = () => <span className="gestao-seta"><Chevron size={24} dir="right" /></span>

// Gestão RI-508: variante "Criada" — banner com a ilustração e o botão "Agendar". Também na aba Cartões-resposta
// (Ajustes Gestão cartões RI-1702)
export function BannerCriada({ onAplicar }) {
  return (
    <section className="gestao-banner">
      <img className="gestao-banner__ilustracao" src={marca.ilustracoes.gestao} alt="" width="320" height="213" draggable={false} />
      <div className="gestao-banner__conteudo">
        <div>
          <h2>Vamos começar agendando?</h2>
          <p>Agende de forma digital para os estudantes responderem pela plataforma ou impressa para baixar cartões-resposta</p>
        </div>
        <button type="button" className="gestao-botao-primario" onClick={onAplicar}>Agendar</button>
      </div>
    </section>
  )
}

// Gestão RI-512: respostas (só "Aguardando correção"); o "Corrigir" abre a TELA-010 (Correção de redação RI-915)
function CardRespostas({ r, onCorrigir }) {
  return (
    <section className="gestao-card gestao-card--linha gestao-card--respostas">
      <div className="gestao-card__titulo">
        <Caixa tom="aviso"><Checklist /></Caixa>
        <h2>{r.respostas}</h2>
        <span className="gestao-tag-aviso">{r.paraCorrigir}</span>
      </div>
      <button type="button" className="gestao-botao-primario gestao-botao-primario--grande" onClick={onCorrigir}>Corrigir <Chevron size={20} dir="right" /></button>
    </section>
  )
}

// Gestão RI-509: aplicações
function CardAplicacoes({ r, onAplicar }) {
  return (
    <section className="gestao-card gestao-card--linha">
      <div className="gestao-card__titulo gestao-card__titulo--duas">
        <Caixa><ComputerFile /></Caixa>
        <div>
          <h2>{r.aplicacoes}</h2>
          <p className="gestao-info-linha">
            <span>Último agendamento • Impressa</span>
            <span><Calendar />{r.dataInicial}</span>
            <span><Student />{r.estudantes}</span>
          </p>
        </div>
      </div>
      <div className="gestao-card__acoes"><button type="button" className="gestao-pilula gestao-pilula--botao" onClick={onAplicar}>Agendar</button><Seta /></div>
    </section>
  )
}

// Gestão RI-511 + Ajustes Gestão anexos RI-1603: anexos em largura total; o card é um botão que abre o drawer "Anexos"
// (TELA-012). O N vem de `anexosDaAtividade`, a mesma lista que o drawer mostra
function CardAnexos({ r, onAbrir, refCard }) {
  return (
    <button type="button" className="gestao-card gestao-card--linha gestao-card--botao" onClick={onAbrir} ref={refCard}>
      <span className="gestao-card__titulo">
        <Caixa><Paperclip /></Caixa>
        <span className="gestao-card__rotulo">{r.anexos}</span>
      </span>
      <Seta />
    </button>
  )
}

// Gestão RI-505: o Resumo depende do status — "Criada" (banner), "Em andamento" (também Agendada e Finalizada) e
// "Em correção" ("Aguardando correção": respostas no topo). Ajustes Gestão anexos RI-1602: sem o card "Cartões-resposta";
// os cards ficam empilhados em largura total
export default function ResumoGestao({ atividade, turma, onAplicar, onCorrigir, onAbrirAnexos, refAnexos }) {
  const variante = varianteDoResumo(atividade.status)
  const r = resumoDaAtividade(atividade, turma)
  return (
    <div className="gestao-resumo" data-variante={variante}>
      {variante === 'criada' ? (
        <BannerCriada onAplicar={onAplicar} />
      ) : (
        <>
          {variante === 'correcao' && <CardRespostas r={r} onCorrigir={onCorrigir} />}
          <CardAplicacoes r={r} onAplicar={onAplicar} />
          <CardAnexos r={r} onAbrir={onAbrirAnexos} refCard={refAnexos} />
        </>
      )}
    </div>
  )
}
