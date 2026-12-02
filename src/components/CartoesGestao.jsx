import { useState } from 'react'
import { Chevron, CartoesIcone } from './Icons.jsx'
import { BannerCriada } from './ResumoGestao.jsx'
import { varianteDoResumo, cartoesDaAtividade } from '../lib/gestao.js'

// Ajustes Gestão cartões RI-1704: os 4 números da linha expandida (ícone, rótulo em cima e valor grande)
const NUMEROS = [
  { chave: 'faltaEnviar', rotulo: 'Falta enviar', icone: 'enviar', tom: 'neutro' },
  { chave: 'revisar', rotulo: 'Revisar', icone: 'revisar', tom: 'aviso' },
  { chave: 'finalizada', rotulo: 'Finalizada', icone: 'finalizada', tom: 'sucesso' },
  { chave: 'comErro', rotulo: 'Com erro', icone: 'erro', tom: 'erro' },
]

// RI-1706/PAD-1704: "Enviar" só antes de todos os cartões chegarem ("Agendada" e "Em andamento"/"Cartões pendentes")
const ENVIO_FECHADO = ['Aguardando correção', 'Finalizada']

// Ajustes Gestão cartões RI-1703 a RI-1707 (Figma 6481-59812): card "Redações". Abre sempre recolhido (PAD-1705);
// "Gerenciar" é estático (RI-1707); "Enviar" abre o drawer de envio da TELA-006 ou fica desabilitado
function CardRedacoes({ atividade, turma, onEnviar }) {
  const [aberto, setAberto] = useState(false)
  const c = cartoesDaAtividade(atividade, turma)
  const envioFechado = ENVIO_FECHADO.includes(atividade.status)
  const finalizada = c.faltaEnviar === 0
  return (
    <section className="gestao-card cartoes-card">
      <div className="cartoes-card__topo">
        <div className="gestao-card__titulo">
          <span className="gestao-caixa gestao-caixa--azul cartoes-card__caixa"><CartoesIcone nome="leitura" size={24} /></span>
          <div>
            <h2>Redações</h2>
            <p className="gestao-card__sub">{c.totalTexto}</p>
          </div>
        </div>
        <div className="cartoes-card__acoes">
          <span className="cartoes-card__lidos">{c.lidosTexto}</span>
          <span className="apl-botao-secundario cartoes-botao cartoes-botao--estatico">Gerenciar</span>
          {envioFechado
            ? <span className="apl-botao-secundario cartoes-botao cartoes-botao--desabilitado" aria-disabled="true">Enviar</span>
            : <button type="button" className="apl-botao-secundario cartoes-botao" onClick={onEnviar}>Enviar</button>}
          <button
            type="button"
            className="cartoes-card__seta"
            aria-expanded={aberto}
            aria-label={aberto ? 'Recolher' : 'Expandir'}
            onClick={() => setAberto((v) => !v)}
          >
            <Chevron size={20} dir={aberto ? 'up' : 'down'} />
          </button>
        </div>
      </div>
      {aberto && (
        <div className="cartoes-card__detalhe">
          <div className="gestao-card__titulo">
            <span className="cartoes-card__pilha"><CartoesIcone nome="pilha" size={24} /></span>
            <div>
              <h3>{finalizada ? 'Leitura finalizada' : 'Aguardando envio de cartões'}</h3>
              <p className="gestao-card__sub">{finalizada ? 'Todos os cartões foram enviados' : 'Envie arquivos para leitura'}</p>
            </div>
          </div>
          <dl className="cartoes-numeros">
            {NUMEROS.map((n) => (
              <div key={n.chave} className="cartoes-numero">
                <span className={`cartoes-numero__icone cartoes-numero__icone--${n.tom}`}><CartoesIcone nome={n.icone} /></span>
                <dt>{n.rotulo}</dt>
                <dd>{c[n.chave]}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
    </section>
  )
}

// Ajustes Gestão cartões RI-1702: na "Criada", o mesmo banner do Resumo (o "Agendar" abre a TELA-007); nas demais, o card
export default function CartoesGestao({ atividade, turma, onAplicar, onEnviar }) {
  return (
    <div className="gestao-resumo">
      {varianteDoResumo(atividade.status) === 'criada'
        ? <BannerCriada onAplicar={onAplicar} />
        : <CardRedacoes atividade={atividade} turma={turma} onEnviar={onEnviar} />}
    </div>
  )
}
