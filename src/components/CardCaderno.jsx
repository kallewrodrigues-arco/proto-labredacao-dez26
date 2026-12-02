import marca from '../marca.js'
import capa from '../assets/caderno-capa.png'
import { DisciplinaIcone } from './Icons.jsx'
import { hashCaderno } from '../lib/rotas.js'

// Rodada 2 RI-2102: card de caderno do Hub de Turmas (visão Cadernos). Em "Compartilhado" o clique abre a primeira turma da lista
const nomeTurma = (t) => t.nome.replace('Série', 'série')

export default function CardCaderno({ caderno, turmas }) {
  const meta = turmas.length === 1 ? `Usado na turma ${nomeTurma(turmas[0])}` : `Compartilhado entre ${turmas.length} turmas`
  return (
    <a className="card-caderno" href={hashCaderno(turmas[0].id, caderno.id)} title={turmas.map((t) => t.nome).join(', ')}>
      <img className="card-caderno__capa" src={capa} alt="" draggable={false} />
      <span className="card-caderno__icone" style={{ background: caderno.corIcone }}>
        <DisciplinaIcone nome={caderno.icone} size={20} />
      </span>
      <span className="card-caderno__corpo">
        <span className="card-caderno__nome">{caderno.nome}</span>
        <span className="card-caderno__meta"><span className="card-caderno__meta-texto">{meta}</span></span>
      </span>
      <span className="card-caderno__marca">
        <img src={marca.logos.quadrado} alt="" width="24" height="24" />
        <span>{marca.nome}</span>
      </span>
    </a>
  )
}
