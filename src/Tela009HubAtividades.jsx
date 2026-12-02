import { useEffect, useMemo, useRef, useState } from 'react'
import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import { Chevron } from './components/Icons.jsx'
import FaixaAtalhos from './components/FaixaAtalhos.jsx'
import AtividadesFiltros from './components/AtividadesFiltros.jsx'
import TabelaHubAtividades from './components/TabelaHubAtividades.jsx'
import { CardsStatus, SemResultadoAtividades } from './components/TabelaAtividades.jsx'
import Rodape from './components/Rodape.jsx'
import {
  ANO_PADRAO, OPCOES_ANO, OPCOES_TIPO, OPCOES_TURMA, OPCOES_DISCIPLINA, PERIODOS_HUB, ITENS_POR_PAGINA,
  FILTROS_PADRAO_HUB, carregarAtividadesHub, filtrarHub, calcularCardsHub, buscaEfetiva, ESPERA_BUSCA_MS,
  ordenarHub, paginarHub, ehPadraoHub, filtrarPorCardHub, cardValido,
} from './lib/hubAtividades.js'

// RI-806: o estado (busca, filtros, ordenação, itens por página e página) vem do App.jsx para sobreviver à ida e volta
// da TELA-006 e ao menu lateral (RI-803)
export default function Tela009HubAtividades({
  busca, setBusca, filtros, setFiltros, ordenacao, setOrdenacao, limite, setLimite, pagina, setPagina, onAbrirLinha,
  card, setCard, onAbrirLab,
}) {
  const tabelaRef = useRef(null)
  // RI-822: relê o gerador a cada abertura da tela (status e período das linhas 2 a 4 mudam com a TELA-007 e a TELA-008)
  const todas = useMemo(() => carregarAtividadesHub(), [])
  const chipsHub = useMemo(() => [
    { key: 'ano', base: ANO_PADRAO, opcoes: OPCOES_ANO, multi: false, padrao: ANO_PADRAO, sempreAtivo: true },
    { key: 'tipo', base: 'Tipo de atividade', opcoes: OPCOES_TIPO, multi: true, icone: 'tipo' },
    { key: 'periodo', base: 'Período de aplicação', opcoes: PERIODOS_HUB, multi: false, icone: 'periodo' },
    { key: 'turma', base: 'Turma', opcoes: OPCOES_TURMA, multi: true, icone: 'turma' },
    { key: 'disciplina', base: 'Disciplina', opcoes: OPCOES_DISCIPLINA, multi: true, icone: 'disciplina' },
  ], []) // RI-827: 5 chips, sem "Docente"

  // RI-810 (v2.1, PAD-828): o campo mostra o que se digita; a busca só é aplicada 400 ms depois da última tecla e só
  // muda a lista quando a busca efetiva (3 ou mais caracteres) muda
  const [texto, setTexto] = useState(busca)
  useEffect(() => {
    if (texto === busca) return undefined
    const id = setTimeout(() => {
      const mudou = buscaEfetiva(texto) !== buscaEfetiva(busca)
      setBusca(texto)
      if (mudou) { setPagina(1); rolarTopo() }
    }, ESPERA_BUSCA_MS)
    return () => clearTimeout(id)
  }, [texto]) // eslint-disable-line react-hooks/exhaustive-deps

  const filtradas = useMemo(() => filtrarHub(todas, busca, filtros), [todas, busca, filtros])
  const cards = useMemo(() => {
    const c = calcularCardsHub(filtradas)
    return { cartoesPendentes: c.cartoesPendentes, paraCorrigir: c.paraCorrigir, Criadas: c.criadas, Agendadas: c.agendadas, 'Em andamento': c.emAndamento, Finalizadas: c.finalizadas }
  }, [filtradas])
  // RI-814 (v2.1, PAD-829): se o card selecionado passa a 0 (busca ou filtro novo), a seleção é desfeita
  const cardAtivo = cardValido(card, cards)
  useEffect(() => { if (card !== cardAtivo) setCard(null) }, [card, cardAtivo]) // eslint-disable-line react-hooks/exhaustive-deps
  // Ajustes de interação RI-1906: o card soma (E) com a busca e os filtros, mas não entra na conta dos números
  const linhas = useMemo(() => filtrarPorCardHub(filtradas, cardAtivo), [filtradas, cardAtivo])
  const ordenadas = useMemo(() => ordenarHub(linhas, ordenacao?.coluna, ordenacao?.direcao), [linhas, ordenacao])
  const { total, itens } = paginarHub(ordenadas, limite, pagina)
  const semResultado = linhas.length === 0

  const rolarTopo = () => tabelaRef.current?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  // RI-819: buscar, filtrar, ordenar ou mudar o seletor volta à página 1 e rola ao início da tabela
  const aoAplicar = (parcial) => { setFiltros({ ...filtros, ...parcial }); setPagina(1); rolarTopo() }
  // RI-813: volta ao padrão, apaga busca e ordenação, volta à página 1
  const aoLimpar = () => { setTexto(''); setBusca(''); setFiltros(FILTROS_PADRAO_HUB); setOrdenacao(null); setCard(null); setPagina(1); rolarTopo() }
  const aoSelecionarCard = (c) => { setCard(c); setPagina(1) }
  const aoMudarLimite = (n) => { setLimite(n); setPagina(1); rolarTopo() }
  const aoMudarPagina = (p) => { setPagina(p); rolarTopo() }
  // RI-818: um clique alterna crescente, decrescente e volta à ordem padrão
  const aoOrdenar = (coluna) => {
    setOrdenacao(!ordenacao || ordenacao.coluna !== coluna ? { coluna, direcao: 'asc' }
      : ordenacao.direcao === 'asc' ? { coluna, direcao: 'desc' } : null)
    setPagina(1)
    rolarTopo()
  }

  return (
    <div className="tela" data-tela="TELA-009" data-estado={semResultado ? 'EST-802' : 'EST-801'}>
      <MenuLateral ativo="Atividades" hub="Atividades" />
      <BarraSuperior />
      <main className="conteudo conteudo--hub conteudo--hub-atividades">
        <div className="hub-topo">
          <div className="hub-cabecalho">
            <div>
              <h1>Atividades</h1>
              <p>Crie e gerencie suas atividades e avaliações no ano letivo.</p>
            </div>
            <span className="btn btn--primario btn--estatico btn--44">Criar <Chevron size={20} /></span>
          </div>
          <FaixaAtalhos onAbrirLab={onAbrirLab} />
        </div>

        <div className="hub-lista hub-lista--atividades" ref={tabelaRef}>
          <AtividadesFiltros
            busca={texto}
            onBusca={setTexto}
            filtros={filtros}
            onAplicar={aoAplicar}
            onLimpar={aoLimpar}
            limparDesabilitado={ehPadraoHub(texto, filtros, ordenacao) && cardAtivo === null}
            chipsHub={chipsHub}
          />
          <CardsStatus valores={cards} variante="hub" selecionado={cardAtivo} onSelecionar={aoSelecionarCard} desabilitarZero />
          {semResultado ? (
            <SemResultadoAtividades onLimpar={aoLimpar} />
          ) : (
            <div className="hub-tabela">
              <TabelaHubAtividades atividades={itens} ordenacao={ordenacao} onOrdenar={aoOrdenar} onAbrir={onAbrirLinha} />
              <Rodape limite={limite} onLimite={aoMudarLimite} pagina={pagina} total={total} onPagina={aoMudarPagina} opcoes={ITENS_POR_PAGINA} />
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
