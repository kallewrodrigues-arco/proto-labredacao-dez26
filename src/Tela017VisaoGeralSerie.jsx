import { useEffect, useRef, useState } from 'react'
import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import { Chevron, Group, Dots, DisciplinaIcone } from './components/Icons.jsx'
import capa from './assets/caderno-capa.png'
import { hashSerie, hashTurma, hashCaderno } from './lib/rotas.js'
import { cadernosDaSerie } from './lib/turmasCadernos.js'
import data from './mock-data.json'
import { useFecharFora } from './components/useFecharFora.js'

// Rodada 2 (TELA-017): Visão geral da série, aberta pelo nome da série no Hub de Turmas. Layout e textos do artefato
// (`turma-detalhe.dc.html?todas=1&serie=…`, perfil Professor): breadcrumb, cabeçalho "Série / {série} ⌄ / Todas as turmas",
// coluna esquerda com a série e os Cadernos, "Turmas N" e "Cadernos recentes N". "Criar caderno", "+", "…" e as opções
// de criar turma, "Ver segmentos" e "Multisseriada" são estáticos (mãozinha e hover, fora do Tab, sem destino)
const nomeTurma = (t) => t.nome.replace('Série', 'série')
const turmasDaSerie = (serie) => data.turmas.filter((t) => t.serie === serie).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))
const plural = (n, um, varios) => (n === 1 ? `1 ${um}` : `${n} ${varios}`)

function SeletorSerie({ serie, aberto, setAberto }) {
  const raiz = useRef(null)
  useEffect(() => {
    if (!aberto) return undefined
    const fora = (e) => { if (raiz.current && !raiz.current.contains(e.target)) setAberto(false) }
    const esc = (e) => { if (e.key === 'Escape') { setAberto(false); raiz.current?.querySelector('button')?.focus() } }
    document.addEventListener('mousedown', fora)
    document.addEventListener('keydown', esc)
    return () => { document.removeEventListener('mousedown', fora); document.removeEventListener('keydown', esc) }
  }, [aberto, setAberto])

  return (
    <div className="turma-seletor" ref={raiz}>
      <button type="button" className="turma-seletor__botao" aria-expanded={aberto} aria-haspopup="true" onClick={() => setAberto(!aberto)}>
        <span>{serie}</span><Chevron size={20} dir={aberto ? 'up' : 'down'} />
      </button>
      {aberto && (
        <div className="turma-seletor__menu serie-seletor__menu">
          <div className="serie-seletor__cabeca">Série</div>
          {data.series.map((s) => {
            const turmas = turmasDaSerie(s)
            const atual = s === serie
            return (
              <div key={s} className="serie-seletor__linha">
                <a className={`turma-seletor__item${atual ? ' turma-seletor__item--atual' : ''}`} href={hashSerie(s)} onClick={() => setAberto(false)}>
                  <span>{s}</span>
                  <span className="serie-seletor__meta">{atual ? 'Atual' : plural(turmas.length, 'turma', 'turmas')}</span>
                  <Chevron size={16} dir="right" />
                </a>
                <div className="serie-seletor__sub">
                  {turmas.map((t) => <a key={t.id} className="turma-seletor__item" href={hashTurma(t.id)}>{nomeTurma(t)}</a>)}
                </div>
              </div>
            )
          })}
          <div className="serie-seletor__linha">
            <div className="turma-seletor__item serie-seletor__estatico"><span>Multisseriada</span><span className="serie-seletor__meta">0 turmas</span><Chevron size={16} dir="right" /></div>
          </div>
          <div className="turma-seletor__voltar serie-seletor__rodape"><Chevron size={16} dir="left" />Ver segmentos</div>
        </div>
      )}
    </div>
  )
}

export default function Tela017VisaoGeralSerie({ serie, onVoltarHub }) {
  const [seletorAberto, setSeletorAberto] = useState(false)
  const [maisAberto, setMaisAberto] = useState(false)
  const maisRef = useRef(null)
  useFecharFora(maisAberto, () => setMaisAberto(false), maisRef) // C-62: clicar fora fecha sem bloquear o clique
  const turmas = turmasDaSerie(serie)
  const cadernos = cadernosDaSerie(serie)
  const disciplinaDe = (id) => data.disciplinas.find((d) => d.id === id)?.nome ?? id
  const hrefCaderno = ({ caderno, turmas: ts }) => hashCaderno(ts[0].id, caderno.id)

  useEffect(() => {
    if (!maisAberto) return undefined
    const esc = (e) => { if (e.key === 'Escape') setMaisAberto(false) }
    document.addEventListener('keydown', esc)
    return () => document.removeEventListener('keydown', esc)
  }, [maisAberto])

  return (
    <div className="tela" data-tela="TELA-017">
      <MenuLateral hub="Turmas" />
      <BarraSuperior />
      <main className="conteudo conteudo--turma">
        <div className="turma-breadcrumb">
          <nav className="disc-breadcrumb" aria-label="Breadcrumb">
            <button type="button" className="disc-breadcrumb__link" onClick={onVoltarHub}>Turmas</button>
            <Chevron size={16} dir="right" />
            <span className="disc-breadcrumb__atual">{serie}</span>
          </nav>
        </div>

        <header className="turma-cabecalho">
          <span className="turma-cabecalho__tile"><Group /></span>
          <div className="turma-cabecalho__titulo">
            <span className="turma-cabecalho__etiqueta">Série</span>
            <SeletorSerie serie={serie} aberto={seletorAberto} setAberto={setSeletorAberto} />
            <span className="serie-cabecalho__sub">Todas as turmas</span>
          </div>
          <div className="serie-cabecalho__acoes">
            <div className="chip-wrap" ref={maisRef}>
              <button type="button" className="hub-turmas__mais" aria-label="Mais opções" title="Mais opções" aria-expanded={maisAberto} onClick={() => setMaisAberto(!maisAberto)}>
                <Dots />
              </button>
              {maisAberto && (
                <>
                  <div className="hub-turmas__menu hub-turmas__menu--direita">
                    <div className="hub-turmas__estatico">Criar turma</div>
                    <div className="hub-turmas__estatico">Criar várias turmas</div>
                  </div>
                </>
              )}
            </div>
            <span className="btn btn--primario btn--estatico btn--44 turma-cabecalho__criar">+ Criar caderno</span>
          </div>
        </header>

        <div className="turma-corpo">
          <aside className="turma-coluna">
            <a className="turma-coluna__visao turma-coluna__visao--ativo" href={hashSerie(serie)} aria-current="page">
              <span className="turma-coluna__tile"><Group /></span>
              <span><strong>{serie}</strong><small>Todas as turmas</small></span>
            </a>
            <div className="turma-coluna__titulo"><strong>Cadernos</strong><span className="turma-coluna__mais" aria-hidden="true">+</span></div>
            <nav aria-label="Cadernos da série">
              {cadernos.map((c) => (
                <a key={c.caderno.id} className="turma-coluna__caderno" href={hrefCaderno(c)} title={c.caderno.nome}>
                  <span className="turma-coluna__tile" style={{ background: c.caderno.cor, color: c.caderno.corIcone }}><DisciplinaIcone nome={c.caderno.icone} size={18} /></span>
                  <span className="turma-coluna__nome">{c.caderno.nome}</span>
                </a>
              ))}
            </nav>
          </aside>

          <section className="turma-conteudo serie-conteudo">
            <h2 className="serie-secao__titulo">Turmas <span className="turma-aba__n">{turmas.length}</span></h2>
            <div className="serie-turmas">
              {turmas.map((t) => (
                <a key={t.id} className="serie-turma" href={hashTurma(t.id)}>
                  <span className="serie-turma__tile"><Group size={18} /></span>
                  <span className="serie-turma__texto"><strong>{nomeTurma(t)}</strong><small>{plural(t.estudantes, 'estudante', 'estudantes')}</small></span>
                  <Chevron size={18} dir="right" />
                </a>
              ))}
            </div>

            <h2 className="serie-secao__titulo">Cadernos recentes <span className="turma-aba__n">{cadernos.length}</span></h2>
            <div className="serie-cadernos">
              {cadernos.map((c) => (
                <a key={c.caderno.id} className="serie-caderno" href={hrefCaderno(c)} title={c.caderno.nome}>
                  <img className="serie-caderno__capa" src={capa} alt="" draggable={false} />
                  <span className="serie-caderno__texto">
                    <strong>{c.caderno.nome}</strong>
                    <small>
                      <span className="serie-caderno__disc" style={{ background: c.caderno.cor, color: c.caderno.corIcone }}><DisciplinaIcone nome={c.caderno.icone} size={12} /></span>
                      {disciplinaDe(c.caderno.disciplinaId)} • {plural(c.turmas.length, 'turma', 'turmas')}
                    </small>
                  </span>
                </a>
              ))}
            </div>
          </section>
        </div>
      </main>
    </div>
  )
}
