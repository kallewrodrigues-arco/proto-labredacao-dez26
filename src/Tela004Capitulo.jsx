import { useEffect, useMemo, useState } from 'react'
import BarraCapitulo from './components/BarraCapitulo.jsx'
import ChipStatusCapitulo from './components/ChipStatusCapitulo.jsx'
import BarraFiltrosCapitulo from './components/BarraFiltrosCapitulo.jsx'
import ListaAtividades from './components/ListaAtividades.jsx'
import IndiceLateral from './components/IndiceLateral.jsx'
import useEnvioCartoes from './components/useEnvioCartoes.jsx'
import { hashAtividade } from './lib/atividade.js'
import {
  dadosDaCapitulo, cardsDaCapitulo, filtrarCards, gruposDaCapitulo, tagDoCard, vigenciaDoCard, eixosDaCapitulo, exclusivosDoCapitulo,
  dataConclusaoInicial, chaveCapitulo, FILTROS_PADRAO_CAPITULO,
} from './lib/capitulo.js'
import { cadernoDaTurma } from './lib/turmasCadernos.js'
import { cadernoIdDe } from './lib/rotas.js'
import { ID_LAB, ID_REDACAO } from './lib/disciplina.js'
import data from './mock-data.json'

const DURACAO_DESTAQUE = 2000 // RI-2301 (regra do RI-1417): ~2 s
const TILE_REDACAO = { Vídeo: 'video', Exercícios: 'ex', Artigo: 'art' }
const nomeTurma = (t) => t.nome.replace('Série', 'série')

// Rodada 2 TELA-004 (RI-2301 a RI-2308, Capitulo.dc.html): barra "← {caderno} - {turma}", índice lateral recolhível, faixa com
// o título e o status, filtros, exclusivos do professor e os grupos de itens.
// `memoria` (visibilidade), `filtros`, `statusCapitulos` e `concluidoEm` vêm do App e sobrevivem à ida e volta ao Caderno
// (RI-2307); `onAcao(id, nome)` abre a TELA-007, 010 ou 006; "Enviar cartões" abre o drawer aqui e o toast vem do App
export default function Tela004Capitulo({
  turmaId, disciplinaId, cadernoNome, capituloNome, memoria, onMudarMemoria, statusCapitulos, onMudarStatus, concluidoEm,
  onVoltar, onAbrirAtividade, onAcao, onToast, filtros, onFiltros, onIrParaCapitulo,
}) {
  const envio = useEnvioCartoes({ turmaId, disciplinaId, onToast })
  const [destacado, setDestacado] = useState(null) // índice do grupo pintado depois de escolhido no índice lateral
  const [indiceAberto, setIndiceAberto] = useState(true)
  // Só um menu aberto por vez: 'status', 'filtro' ou o id do card com "…" aberto
  const [menu, setMenu] = useState(null)
  const alternarMenu = (id) => (abrir) => setMenu(abrir ? id : null)

  useEffect(() => {
    if (destacado === null) return undefined
    const t = window.setTimeout(() => setDestacado(null), DURACAO_DESTAQUE)
    return () => window.clearTimeout(t)
  }, [destacado])

  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  const caderno = turma ? cadernoDaTurma(turmaId, cadernoIdDe(cadernoNome)) : null
  const dados = useMemo(
    () => (turma && disciplina ? dadosDaCapitulo(turma, disciplina, cadernoNome, capituloNome, statusCapitulos) : null),
    [turma, disciplina, cadernoNome, capituloNome, statusCapitulos, envio.versao], // eslint-disable-line react-hooks/exhaustive-deps
  )
  const cards = useMemo(() => (dados ? cardsDaCapitulo(dados.atividades, memoria) : []), [dados, memoria])
  if (!dados || !caderno) return null // rota inválida não prevista

  const isLab = disciplina.id === ID_LAB
  const filtrados = filtrarCards(cards, filtros, isLab)
  const grupos = gruposDaCapitulo(filtrados, isLab, dados.grupoTitulo)
  const exclusivos = exclusivosDoCapitulo(caderno, disciplina, turma)
  const formatos = [...new Set(cards.map((c) => tagDoCard(c.atividade, isLab)))]
  const limparFiltros = () => onFiltros(FILTROS_PADRAO_CAPITULO)
  const status = dados.capitulo.status
  const rotuloConclusao = status === 'Concluído'
    ? `Concluído em ${concluidoEm ?? dataConclusaoInicial(chaveCapitulo(turmaId, disciplinaId, cadernoNome, capituloNome))}`
    : null

  // RI-2305: alterna Visível/Oculto e guarda em memória
  const alternarVisibilidade = (id) => {
    const visibilidade = Object.fromEntries(cards.map((c) => [c.atividade.id, c.visivel]))
    onMudarMemoria({ visibilidade: { ...visibilidade, [id]: !visibilidade[id] } })
  }

  // RI-2301: no índice, o grupo (eixo) rola até o alto e fica destacado por ~2 s
  const irParaGrupo = (i) => {
    const reduzido = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.getElementById(`cap-g-${i}`)?.scrollIntoView({ block: 'start', behavior: reduzido ? 'auto' : 'smooth' })
    setDestacado(i)
  }
  const itensDoIndice = isLab
    ? eixosDaCapitulo(dados.atividades).map((g) => ({ titulo: g.eixo }))
    : dados.grupoTitulo ? [{ titulo: dados.grupoTitulo }] : []

  const vazio = grupos.length === 0 && !filtros.exclusivos

  return (
    <div className="tela-capitulo cap2" data-tela="TELA-004">
      {/* CA-2301: "{caderno} - {turma}" com a série em minúscula */}
      <BarraCapitulo nome={`${caderno.nome} - ${nomeTurma(turma)}`} onVoltar={onVoltar} />
      <div className="cap2-corpo">
        <IndiceLateral
          aberto={indiceAberto}
          onAlternar={() => setIndiceAberto((a) => !a)}
          caderno={caderno}
          turma={turma}
          disciplina={disciplina}
          estrutura={dados.estrutura}
          capituloAtual={capituloNome}
          grupos={itensDoIndice}
          onIrParaCapitulo={onIrParaCapitulo}
          onIrParaGrupo={irParaGrupo}
        />
        <div className="cap2-coluna">
          <section className="cap2-faixa">
            <span className="cap2-faixa__linha" style={{ background: caderno.corIcone }} />
            <h1 className="cap2-faixa__titulo">{capituloNome}</h1>
            <div className="cap2-faixa__status">
              <ChipStatusCapitulo
                status={status}
                aberto={menu === 'status'}
                onAbrir={() => setMenu('status')}
                onFechar={() => setMenu(null)}
                onEscolher={onMudarStatus}
              />
              {rotuloConclusao && <span className="cap2-faixa__conclusao">{rotuloConclusao}</span>}
            </div>
          </section>
          <main className="capitulo-conteudo cap2-principal" data-estado={vazio ? 'EST-2108' : undefined}>
            <BarraFiltrosCapitulo
              filtros={filtros}
              onFiltros={onFiltros}
              onLimpar={limparFiltros}
              formatos={formatos}
              menuAberto={menu === 'filtro'}
              onMenu={alternarMenu('filtro')}
            />
            <ListaAtividades
              exclusivos={exclusivos}
              grupos={grupos}
              disciplina={disciplina}
              tipoDe={(a) => tagDoCard(a, isLab)}
              tileDe={(a) => (isLab ? 'red' : disciplina.id === ID_REDACAO ? TILE_REDACAO[a.tipo] ?? null : null)}
              vigenciaDe={(a) => (a.prazoFinalizado ? 'Prazo finalizado (28 estudantes)' : vigenciaDoCard(a, turma, disciplina))}
              onAlternarVisibilidade={alternarVisibilidade}
              hrefDe={(a) => hashAtividade(turmaId, disciplinaId, cadernoNome, capituloNome, a.nome)}
              onAbrir={(a) => onAbrirAtividade(a.nome)}
              onAcao={(id, a) => (id === 'enviar' ? envio.abrir(a) : onAcao(id, a.nome))}
              menuAberto={menu}
              onMenu={setMenu}
              grupoDestacado={destacado}
            />
            {vazio && (
              // EST-2108: sem item para o filtro (textos do artefato)
              <div className="capitulo-vazio">
                <p className="capitulo-vazio__titulo">Nenhum conteúdo encontrado</p>
                <p className="capitulo-vazio__texto">Não há conteúdos para o filtro selecionado.</p>
              </div>
            )}
          </main>
        </div>
      </div>
      {envio.drawer}
    </div>
  )
}
