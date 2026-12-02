import { useMemo, useState } from 'react'
import LayoutTurma from './components/LayoutTurma.jsx'
import ChipStatusCapitulo from './components/ChipStatusCapitulo.jsx'
import RelatorioTurma from './components/RelatorioTurma.jsx'
import { Chevron, Folder, UserCard, DisciplinaIcone, Diary, GraficoBarras, EditarIcone, Checklist, Dots } from './components/Icons.jsx'
import { hashCapitulo, hashCaderno, cadernoIdDe } from './lib/rotas.js'
import { cadernosDaTurma, turmasDoCaderno as turmasDoCadernoDaTurma } from './lib/turmasCadernos.js'
import { atividadesDaCaderno, capitulosDaCaderno, progressoCaderno, tituloAgrupador, exclusivosDoDocente } from './lib/caderno.js'
import { ID_LAB, ID_REDACAO } from './lib/disciplina.js'
import marca from './marca.js'
import capa from './assets/caderno-capa.png'
import data from './mock-data.json'

// Rodada 2 (TELA-003 reescrita, RI-2203 a RI-2209): estado guardado ao ir ao Capítulo e restaurado na volta (elevado ao App).
// `unidadesAbertas`: null = padrão (a primeira aberta); `exclusivosIndice`: primeiro card visível do carrossel
export const ESTADO_PADRAO_MATERIA = { unidadesAbertas: null, exclusivosIndice: 0 }
export const estadoPadraoCaderno = () => ESTADO_PADRAO_MATERIA

const POR_PAGINA_EXCLUSIVOS = 3

// Aba Caderno > Exclusivos do docente (RI-2204): 3 cards por vez, setas só habilitadas quando há mais de 3 (EST-2106)
function ExclusivosDoDocente({ itens, indice, setIndice, baixavel, onBaixar }) {
  const visiveis = itens.slice(indice, indice + POR_PAGINA_EXCLUSIVOS)
  const mais = itens.length > POR_PAGINA_EXCLUSIVOS
  return (
    <section className="exclusivos2">
      <div className="exclusivos2__topo">
        <h2>Exclusivos do docente <span className="turma-aba__n">{itens.length}</span></h2>
        {mais && <span className="exclusivos2__faixa">{`${indice + 1}–${indice + visiveis.length} de ${itens.length}`}</span>}
        <span className="exclusivos2__setas">
          <button type="button" className="seta" disabled={!mais || indice === 0} onClick={() => setIndice(Math.max(0, indice - POR_PAGINA_EXCLUSIVOS))} aria-label="Exclusivos anteriores"><Chevron dir="left" /></button>
          <button type="button" className="seta" disabled={!mais || indice + POR_PAGINA_EXCLUSIVOS >= itens.length} onClick={() => setIndice(indice + POR_PAGINA_EXCLUSIVOS)} aria-label="Próximos exclusivos"><Chevron dir="right" /></button>
        </span>
      </div>
      <div className="exclusivos2__lista">
        {visiveis.map((item) => {
          const corpo = (
            <>
              <span className="exclusivos2__icone"><Folder size={20} /></span>
              <span className="exclusivos2__texto"><small>{item.subtitulo}</small><strong>{item.titulo}</strong></span>
            </>
          )
          return baixavel
            ? <button key={item.titulo} type="button" className="exclusivos2__card" onClick={() => onBaixar({ id: Date.now(), arquivo: item.titulo })}>{corpo}</button>
            : <div key={item.titulo} className="exclusivos2__card exclusivos2__card--estatico">{corpo}</div>
        })}
      </div>
    </section>
  )
}

// RI-2205/RI-2206: linha de capítulo ou seção, com "Acessar", chip de status (menu) e "N Atividades" (quando o dado existe)
function LinhaConteudo({ nome, status, atividades, href, onAcessar, menuAberto, onMenu, onMudarStatus }) {
  return (
    // A linha inteira abre o capítulo; o "Acessar" segue sendo o ponto do Tab, e o chip de status (com o menu) não navega
    <div className="conteudo-linha conteudo-linha--clicavel" onClick={(e) => { if (!e.target.closest('a, button, [role="menu"], .capitulo-status')) onAcessar() }}>
      <span className="conteudo-linha__barra" />
      <div className="conteudo-linha__corpo">
        <strong className="conteudo-linha__nome">{nome}</strong>
        <div className="conteudo-linha__acoes">
          <a className="btn-secundario" href={href} onClick={(e) => { e.preventDefault(); onAcessar() }}>Acessar</a>
          <ChipStatusCapitulo status={status} aberto={menuAberto} onAbrir={() => onMenu(true)} onFechar={() => onMenu(false)} onEscolher={onMudarStatus} rotulo={`Status de ${nome}`} />
        </div>
      </div>
      {atividades != null && (
        <span className="conteudo-linha__info"><Checklist size={20} /><strong>{atividades}</strong><small>{atividades === 1 ? 'Atividade' : 'Atividades'}</small></span>
      )}
    </div>
  )
}

function Unidade({ titulo, progresso, aberta, onToggle, children }) {
  return (
    <div className={`unidade${aberta ? ' unidade--aberta' : ''}`}>
      <button type="button" className="unidade__cabecalho" aria-expanded={aberta} onClick={onToggle}>
        <h2>{titulo}</h2>
        <span className="unidade__progresso">
          <span className="acordeao__barra"><span style={{ width: `${progresso}%` }} /></span>
          <span className="acordeao__percentual">{progresso}%</span>
        </span>
        <Chevron size={20} dir={aberta ? 'up' : 'down'} />
      </button>
      {aberta && <div className="unidade__corpo">{children}</div>}
    </div>
  )
}

function Professores({ nomes }) {
  return (
    <ul className="professores-lista">
      {nomes.map((p) => (
        <li key={p}><span className="caderno-avatar">{p.trim().charAt(0)}</span>{p}</li>
      ))}
    </ul>
  )
}

export default function Tela003Caderno({
  turmaId, disciplinaId, cadernoNome, aba, statusCapitulos, onMudarStatusCapitulo, onVoltarHub, onSetaVoltar,
  estado, onMudarEstado, onAbrirCapitulo, onToast,
}) {
  const [menuAberto, setMenuAberto] = useState(null) // só um menu de status aberto por vez
  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  const caderno = turma ? cadernosDaTurma(turma).find((c) => c.nome === cadernoNome) : null
  const cadernoId = cadernoIdDe(cadernoNome)
  const isRedacao = disciplinaId === ID_REDACAO
  const isLab = disciplinaId === ID_LAB

  const atividades = useMemo(() => (turma && disciplina && !isRedacao ? atividadesDaCaderno(turma, disciplina, cadernoNome) : []), [turma, disciplina, cadernoNome, isRedacao])
  const capitulos = useMemo(() => (isRedacao ? [] : capitulosDaCaderno(atividades, disciplina, statusCapitulos)), [atividades, disciplina, statusCapitulos, isRedacao])

  // Grupos de conteúdo: Lab = "Proposta de redação" (3 linhas); LP = "Unidades"; Redação = 3 unidades com 8 capítulos (RI-2205)
  const grupos = useMemo(() => {
    if (!disciplina) return []
    if (isRedacao) {
      return disciplina.unidades.map((u) => {
        const linhas = u.capitulos.map((c) => {
          const nome = `Capítulo ${c.numero} - ${c.nome}`
          return { nome, status: statusCapitulos[nome] ?? c.status, atividades: null }
        })
        const concluidos = linhas.filter((l) => l.status === 'Concluído').length
        return { titulo: u.nome, linhas, progresso: Math.round((concluidos / linhas.length) * 100) }
      })
    }
    return [{
      titulo: tituloAgrupador(disciplina),
      linhas: capitulos.map((c) => ({ nome: c.nome, status: c.status, atividades: c.atividades.length })),
      progresso: progressoCaderno(atividades),
    }]
  }, [disciplina, isRedacao, capitulos, atividades, statusCapitulos])

  if (!turma || !disciplina || !caderno) return null

  const abertas = estado.unidadesAbertas ?? [grupos[0]?.titulo]
  const alternar = (titulo) => onMudarEstado({ unidadesAbertas: abertas.includes(titulo) ? abertas.filter((t) => t !== titulo) : [...abertas, titulo] })
  const nTurmas = turmasDoCadernoDaTurma(turma, caderno).length
  const exclusivos = isRedacao ? disciplina.exclusivos : exclusivosDoDocente(caderno, disciplina, turma)
  const professores = caderno.professores
  const irParaAba = (a) => { window.location.hash = hashCaderno(turmaId, cadernoId, a) }
  const abas = [
    { id: undefined, rotulo: 'Caderno', icone: <Diary /> },
    { id: 'relatorio', rotulo: 'Relatório', icone: <GraficoBarras size={20} /> },
    { id: 'professores', rotulo: 'Professores', icone: <UserCard size={20} />, n: professores.length },
  ]

  return (
    <LayoutTurma turma={turma} caderno={caderno} onVoltarHub={onVoltarHub} onSetaVoltar={onSetaVoltar}>
      <div className="caderno-faixa" style={{ background: `linear-gradient(180deg, ${caderno.cor} 0%, #fff 100%)` }}>
        <span className="caderno-faixa__icone" style={{ color: caderno.corIcone }}><DisciplinaIcone nome={caderno.icone} size={20} /></span>
        <span>{disciplina.nome}</span>
      </div>

      <div className="caderno-cartao">
        <span className="caderno-cartao__capa" aria-hidden="true">
          <img className="caderno__imagem" src={capa} alt="" draggable={false} />
          <img className="caderno__selo" src={marca.logos.selo} alt="" width="26" height="26" draggable={false} />
        </span>
        <span className="caderno-cartao__tile" style={{ background: caderno.corIcone }}><DisciplinaIcone nome={caderno.icone} size={24} /></span>
        <div className="caderno-cartao__texto">
          <h1>{caderno.nome}</h1>
          <span className="estatico-inline"><UserCard size={16} />{nTurmas === 1 ? '1 turma' : `${nTurmas} turmas`}<Chevron size={16} /></span>
        </div>
        <span className="estatico-inline caderno-cartao__publicado"><i className="ponto ponto--sucesso" /> Publicado <Chevron size={16} /></span>
        <span className="btn-secundario btn-secundario--estatico caderno-cartao__editar"><EditarIcone /> Editar caderno</span>
        <span className="caderno-cartao__mais" aria-hidden="true"><Dots /></span>
      </div>

      <nav className="turma-abas turma-abas--caderno" role="tablist">
        {abas.map((a) => (
          <button key={a.rotulo} type="button" role="tab" aria-selected={aba === a.id} className={`turma-aba${aba === a.id ? ' turma-aba--ativa' : ''}`} onClick={() => irParaAba(a.id)}>
            {a.icone}{a.rotulo}{a.n != null && <span className="turma-aba__n">{a.n}</span>}
          </button>
        ))}
      </nav>

      {aba === 'relatorio' && <RelatorioTurma turma={turma} onBaixar={onToast} />}
      {aba === 'professores' && <Professores nomes={professores} />}
      {aba === undefined && (
        <div className="caderno-conteudo" data-estado="EST-2106">
          <ExclusivosDoDocente
            itens={exclusivos}
            indice={estado.exclusivosIndice}
            setIndice={(i) => onMudarEstado({ exclusivosIndice: i })}
            baixavel={isLab || isRedacao}
            onBaixar={onToast}
          />
          {grupos.map((g) => (
            <Unidade key={g.titulo} titulo={g.titulo} progresso={g.progresso} aberta={abertas.includes(g.titulo)} onToggle={() => alternar(g.titulo)}>
              {g.linhas.map((l) => (
                <LinhaConteudo
                  key={l.nome}
                  nome={l.nome}
                  status={l.status}
                  atividades={l.atividades}
                  href={hashCapitulo(turmaId, cadernoId, l.nome)}
                  onAcessar={() => onAbrirCapitulo(l.nome)}
                  menuAberto={menuAberto === l.nome}
                  onMenu={(abrir) => setMenuAberto(abrir ? l.nome : null)}
                  onMudarStatus={(status) => onMudarStatusCapitulo(l.nome, status)}
                />
              ))}
            </Unidade>
          ))}
        </div>
      )}
    </LayoutTurma>
  )
}
