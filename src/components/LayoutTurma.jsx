import { useEffect, useRef, useState } from 'react'
import { MenuLateral, BarraSuperior } from './Shell.jsx'
import { Chevron, Group, DisciplinaIcone } from './Icons.jsx'
import { hashTurma, hashCaderno } from '../lib/rotas.js'
import { cadernosDaTurma } from '../lib/turmasCadernos.js'
import data from '../mock-data.json'

// Rodada 2 RI-2202/RI-2203 (layout do `turma-detalhe`, perfil Professor): breadcrumb sem seta de voltar (decisão de 02/12), cabeçalho "TURMA {turma} ⌄" com o
// seletor de turma, "Criar caderno" (estático) e a coluna esquerda com "Visão geral" e a lista de Cadernos
const nomeSerie = (t) => t.nome.replace('Série', 'série')

// C-64: com um caderno aberto, trocar de turma abre o mesmo caderno na turma escolhida (os cadernos são os da série)
function SeletorTurma({ turma, caderno }) {
  const [aberto, setAberto] = useState(false)
  const raiz = useRef(null)
  const turmas = data.turmas.filter((t) => t.serie === turma.serie).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

  useEffect(() => {
    if (!aberto) return undefined
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(false) }
    const esc = (e) => { if (e.key === 'Escape') { setAberto(false); raiz.current?.querySelector('button')?.focus() } }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc) }
  }, [aberto])

  return (
    <div className="turma-seletor" ref={raiz}>
      <button type="button" className="turma-seletor__botao" aria-expanded={aberto} aria-haspopup="true" onClick={() => setAberto(!aberto)}>
        <span>{nomeSerie(turma)}</span><Chevron size={20} dir={aberto ? 'up' : 'down'} />
      </button>
      {aberto && (
        <div className="turma-seletor__menu">
          <div className="turma-seletor__voltar"><Chevron size={16} dir="left" />Ver séries</div>
          {turmas.map((t) => (
            <a key={t.id} className={`turma-seletor__item${t.id === turma.id ? ' turma-seletor__item--atual' : ''}`} href={caderno ? hashCaderno(t.id, caderno.id) : hashTurma(t.id)} onClick={() => setAberto(false)}>
              {nomeSerie(t)}{t.id === turma.id && <span className="turma-seletor__atual">Atual</span>}
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

// `caderno` = caderno aberto (null na Visão geral); `rotulo` = último item do breadcrumb
export default function LayoutTurma({ turma, caderno = null, onVoltarHub, children }) {
  const cadernos = cadernosDaTurma(turma)
  return (
    <div className="tela" data-tela={caderno ? 'TELA-003' : 'TELA-015'}>
      <MenuLateral hub="Turmas" />
      <BarraSuperior />
      <main className="conteudo conteudo--turma">
        <div className="turma-breadcrumb">
          <nav className="disc-breadcrumb" aria-label="Breadcrumb">
            <button type="button" className="disc-breadcrumb__link" onClick={onVoltarHub}>Turmas</button>
            <Chevron size={16} dir="right" />
            <button type="button" className="disc-breadcrumb__link" onClick={onVoltarHub}>{turma.serie}</button>
            <Chevron size={16} dir="right" />
            {caderno ? (
              <>
                <a className="disc-breadcrumb__link" href={hashTurma(turma.id)}>{nomeSerie(turma)}</a>
                <Chevron size={16} dir="right" />
                <span className="disc-breadcrumb__atual">{caderno.nome}</span>
              </>
            ) : <span className="disc-breadcrumb__atual">{nomeSerie(turma)}</span>}
          </nav>
        </div>

        <header className="turma-cabecalho">
          <span className="turma-cabecalho__tile"><Group /></span>
          <div className="turma-cabecalho__titulo">
            <span className="turma-cabecalho__etiqueta">Turma</span>
            <SeletorTurma turma={turma} caderno={caderno} />
          </div>
          <span className="btn btn--primario btn--estatico btn--44 turma-cabecalho__criar">+ Criar caderno</span>
        </header>

        <div className="turma-corpo">
          <aside className="turma-coluna">
            <a className={`turma-coluna__visao${caderno ? '' : ' turma-coluna__visao--ativo'}`} href={hashTurma(turma.id)} aria-current={caderno ? undefined : 'page'}>
              <span className="turma-coluna__tile"><Group /></span>
              <span><strong>{nomeSerie(turma)}</strong><small>Visão geral da turma</small></span>
            </a>
            <div className="turma-coluna__titulo"><strong>Cadernos</strong><span className="turma-coluna__mais" aria-hidden="true">+</span></div>
            <nav aria-label="Cadernos da turma">
              {cadernos.map((c) => (
                <a key={c.id} className={`turma-coluna__caderno${caderno?.id === c.id ? ' turma-coluna__caderno--ativo' : ''}`} href={hashCaderno(turma.id, c.id)} title={c.nome} aria-current={caderno?.id === c.id ? 'page' : undefined}>
                  <span className="turma-coluna__tile" style={{ background: c.cor, color: c.corIcone }}><DisciplinaIcone nome={c.icone} size={18} /></span>
                  <span className="turma-coluna__nome">{c.nome}</span>
                </a>
              ))}
            </nav>
          </aside>
          <section className="turma-conteudo">{children}</section>
        </div>
      </main>
    </div>
  )
}
