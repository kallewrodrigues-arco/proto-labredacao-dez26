import { Chevron, Clock, Student, DisciplinaIcone } from './Icons.jsx'
import { hashTurma, hashCaderno } from '../lib/rotas.js'

// Rodada 2 RI-2103: card de turma do Hub de Turmas (visão Turmas). A tag abre o caderno; o card abre a Visão geral.
// "Exibir na lista" (RI-2101): Turno, Estudantes e Nome dos cadernos
const MAX_TAGS = 4

export default function CardTurma({ turma, cadernos, exibir }) {
  const visiveis = exibir.mats ? cadernos.slice(0, MAX_TAGS) : []
  const resto = exibir.mats ? cadernos.length - visiveis.length : 0
  const meta = [
    exibir.turno && <span key="t" className="card-turma__item"><Clock size={15} />{turma.turno}</span>,
    exibir.turno && exibir.est && <span key="p" className="card-turma__ponto" />,
    exibir.est && <span key="e" className="card-turma__item"><Student size={15} />{turma.estudantes} estudantes</span>,
  ].filter(Boolean)

  return (
    <div className="card-turma">
      <a className="card-turma__topo" href={hashTurma(turma.id)}>
        <span className="card-turma__titulo">
          <span className="card-turma__nome">{turma.nome.replace('Série', 'série')}</span>
          {meta.length > 0 && <span className="card-turma__meta">{meta}</span>}
        </span>
        <Chevron size={18} dir="right" />
      </a>
      {exibir.mats && (
        <div className="card-turma__tags">
          {visiveis.map((c) => (
            <a key={c.id} className="tag-caderno" href={hashCaderno(turma.id, c.id)} title={c.nome}>
              <span className="tag-caderno__icone" style={{ background: c.corIcone }}><DisciplinaIcone nome={c.icone} size={16} /></span>
              <span className="tag-caderno__nome">{c.nome}</span>
            </a>
          ))}
          {resto > 0 && <span className="tag-caderno tag-caderno--mais">{`+${resto} ${resto === 1 ? 'caderno' : 'cadernos'}`}</span>}
        </div>
      )}
    </div>
  )
}
