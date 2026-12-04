import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import Tela001HubTurmas from './Tela001HubTurmas.jsx'
import Tela003Caderno, { estadoPadraoCaderno } from './Tela003Caderno.jsx'
import Tela004Capitulo from './Tela004Capitulo.jsx'
import Tela005Proposta from './Tela005Proposta.jsx'
import Tela006Gestao from './Tela006Gestao.jsx'
import Tela007Aplicar from './Tela007Aplicar.jsx'
import Tela009HubAtividades from './Tela009HubAtividades.jsx'
import Tela010Correcao from './Tela010Correcao.jsx'
import Tela013Home from './Tela013Home.jsx'
import ToastDownload from './components/ToastDownload.jsx'
import { BotaoRecomecar } from './components/Shell.jsx'
import { hashAtividade } from './lib/atividade.js'
import { parseHash, hashTurma, hashCaderno, hashCapitulo, cadernoIdDe, HASH_RESET, EVENTO_LIMPAR_FILTROS } from './lib/rotas.js'
import Tela016HubRecursos from './Tela016HubRecursos.jsx'
import Tela018Relatorios from './Tela018Relatorios.jsx'
import { ESTADO_PADRAO_RECURSOS } from './lib/recursosEstado.js'
import { LAB } from './lib/recursos.js'
import Tela015VisaoGeralTurma from './Tela015VisaoGeralTurma.jsx'
import Tela017VisaoGeralSerie from './Tela017VisaoGeralSerie.jsx'
import { ESTADO_PADRAO_HUB_TURMAS } from './lib/hub.js'
import { FILTROS_PADRAO_HUB } from './lib/hubAtividades.js'
import { FILTROS_PADRAO_CAPITULO, dataDeHoje } from './lib/capitulo.js'

// Aplicar RI-613: o toast "Atividade agendada" fica fora das telas para aparecer na tela de origem depois de salvar.
// Ajustes gerais RI-1034: o mesmo toast mostra "Cartões enviados" quando o drawer abre sobre a TELA-002 ou a TELA-004
export default function App() {
  const [toastApp, setToastApp] = useState(null)
  return (
    <>
      <AppTelas setToastApp={setToastApp} />
      <BotaoRecomecar />
      <ToastDownload toast={toastApp} onFechar={() => setToastApp(null)} />
    </>
  )
}

// Rodada 2 RI-2701: `#/reset` zera todo o estado em memória (hubs, filtros, status de capítulo, Visível/Oculto, favoritos,
// agendamentos, notas enviadas) e abre `#/`. Recarregar a página é o jeito que garante isso, inclusive nos registros
// guardados nos módulos (lib/aplicacoes.js); a marca (`?m=`) fica
function reiniciar() {
  window.location.replace(`${window.location.pathname}${window.location.search}#/`)
  window.location.reload()
}
if (window.location.hash === HASH_RESET) window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/`)

function AppTelas({ setToastApp }) {
  // Estado do Hub elevado para sobreviver à ida e volta da TELA-002 (RI-103, RI-019)
  const [recursos, setRecursos] = useState(ESTADO_PADRAO_RECURSOS) // RI-2401: busca, filtros, favoritos e "Mostrar mais" do Hub de Recursos
  const [hubTurmas, setHubTurmas] = useState(ESTADO_PADRAO_HUB_TURMAS) // RI-2106: visão, filtros, busca e ordem

  // Estado do Hub de Atividades elevado para sobreviver à TELA-006 e ao menu lateral (Hub de Atividades RI-803, RI-806)
  const [hubBusca, setHubBusca] = useState('')
  const [hubFiltros, setHubFiltros] = useState(FILTROS_PADRAO_HUB)
  const [hubOrdenacao, setHubOrdenacao] = useState(null)
  const [hubLimite, setHubLimite] = useState(10)
  const [hubPagina, setHubPagina] = useState(1)
  const [hubCard, setHubCard] = useState(null) // Ajustes de interação RI-1906: card de status selecionado

  // Estado da TELA-003 elevado para sobreviver à ida e volta da TELA-004 (Seção RI-304). Só vale para a
  // matéria da `chave`; é descartado ao ir para a TELA-002 ou o Hub.
  const [matEstado, setMatEstado] = useState(null)
  // Seção novo layout RI-1418: visibilidade dos cards da TELA-004 ({ [chave]: { visibilidade: { id: true|false } } }) e
  // status da seção ({ [chave]: 'Planejado' | 'Em andamento' | 'Concluído' }), por turma, disciplina, matéria e seção.
  // Só em memória: recarregar volta ao padrão
  const [capituloMemoria, setCapituloMemoria] = useState({})
  const [capituloStatus, setCapituloStatus] = useState({})
  // RI-1410: filtros da TELA-004 ({ chave, status: [], agendados }); só valem para a seção da `chave` (limpos ao abrir
  // outra seção). Índice e eixos RI-1107: card a destacar na chegada pelo índice ({ chave, id }), consumido uma vez
  const [capituloFiltros, setCapituloFiltros] = useState(null)
  const [capituloConcluidoEm, setCapituloConcluidoEm] = useState({}) // RI-2302: chave do capítulo → 'dd/mm' da mudança para Concluído
  // true quando a TELA-004 foi aberta de dentro do app (dá para voltar com history.back)
  const veioDaCaderno = useRef(false)
  // idem para a TELA-005 aberta a partir da TELA-004 (Proposta PAD-402) ou da linha da TELA-002 (Ajustes gerais RI-1015)
  const veioDaCapitulo = useRef(false)
  // true quando a TELA-006 foi aberta da TELA-005 no estado inicial (o breadcrumb pode usar history.back)
  const veioDaAtividade = useRef(false)
  // true quando a TELA-006 foi aberta pela linha de proposta de redação do Hub de Atividades (RI-823): o breadcrumb "Atividades" volta ao hub
  const veioDoHubAtividades = useRef(false)
  const veioDaVisaoGeral = useRef(false) // Rodada 2 RI-2201: a Gestão foi aberta pela linha da Visão geral da turma
  // true quando a TELA-005 foi aberta pelo botão "Proposta" da TELA-006 (a seta volta à TELA-006)
  const veioDaGestao = useRef(false)
  // true quando a TELA-007 foi aberta de dentro do app (a origem — TELA-005 ou TELA-006 — fica no histórico)
  const veioDoApp = useRef(false)
  // idem para a TELA-010 (Correção de redação RI-902): a origem (TELA-005 ou TELA-006) fica no histórico
  const corrigirDoApp = useRef(false)

  const [rota, setRota] = useState(() => parseHash(window.location.hash))

  // Botão do menu lateral (Rodada 2): limpa os filtros, buscas e ordens de todas as telas e deixa a Home abrir. Não
  // desfaz o que a pessoa fez (agendamentos, status, Visível/Oculto, favoritos); isso é do `#/reset`. Os filtros que
  // vivem dentro de cada tela (Visão geral da turma, Caderno) somem quando a tela é desmontada ao abrir a Home
  useEffect(() => {
    const limpar = () => {
      setHubTurmas(ESTADO_PADRAO_HUB_TURMAS)
      setHubBusca('')
      setHubFiltros(FILTROS_PADRAO_HUB)
      setHubOrdenacao(null)
      setHubLimite(10)
      setHubPagina(1)
      setHubCard(null)
      setRecursos((r) => ({ ...ESTADO_PADRAO_RECURSOS, buscas: r.buscas, favoritos: r.favoritos }))
      setMatEstado(null)
      setCapituloFiltros(null)
    }
    window.addEventListener(EVENTO_LIMPAR_FILTROS, limpar)
    return () => window.removeEventListener(EVENTO_LIMPAR_FILTROS, limpar)
  }, [])

  // Ajustes de interação RI-1915/RI-1916: rolagem centralizada aqui. Ao sair de uma tela, a posição fica guardada por
  // endereço (só em memória). A tela de destino abre no topo, exceto quando é "voltar": as setas e os botões que já
  // devolvem à origem (marcados com `comoVoltar`, PAD-1908) e o Voltar do navegador (o endereço anterior da pilha, sem
  // clique ou tecla recente). Avançar do navegador, links do breadcrumb e endereço digitado abrem no topo.
  const posicoes = useRef({})
  const pilha = useRef([window.location.hash])
  const indicePilha = useRef(0)
  const intencaoVoltar = useRef(0) // momento em que uma seta/botão de voltar foi acionado
  const ultimaInteracao = useRef(0) // último clique ou Enter/Espaço (navegação feita pela pessoa dentro da tela)
  const restaurar = useRef(false)
  const comoVoltar = (fn) => (...args) => { intencaoVoltar.current = performance.now(); return fn(...args) }

  useEffect(() => {
    if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'
    const marcarInteracao = (e) => { if (e.type === 'click' || e.key === 'Enter' || e.key === ' ') ultimaInteracao.current = performance.now() }
    const aoMudarHash = () => {
      const novo = window.location.hash
      if (novo === HASH_RESET) { reiniciar(); return }
      const agora = performance.now()
      posicoes.current[pilha.current[indicePilha.current]] = window.scrollY
      const porSeta = agora - intencaoVoltar.current < 1000
      const semInteracao = agora - ultimaInteracao.current > 300
      const ehAnterior = pilha.current[indicePilha.current - 1] === novo
      const ehSeguinte = pilha.current[indicePilha.current + 1] === novo
      intencaoVoltar.current = 0
      restaurar.current = porSeta || (semInteracao && ehAnterior)
      if (ehAnterior && (porSeta || semInteracao)) indicePilha.current -= 1
      else if (ehSeguinte && semInteracao) indicePilha.current += 1
      else {
        pilha.current = [...pilha.current.slice(0, indicePilha.current + 1), novo]
        indicePilha.current = pilha.current.length - 1
      }
      setRota(parseHash(novo))
    }
    window.addEventListener('hashchange', aoMudarHash)
    document.addEventListener('click', marcarInteracao, true)
    document.addEventListener('keydown', marcarInteracao, true)
    return () => {
      window.removeEventListener('hashchange', aoMudarHash)
      document.removeEventListener('click', marcarInteracao, true)
      document.removeEventListener('keydown', marcarInteracao, true)
    }
  }, [])

  // Depois de renderizar a tela nova: restaura a posição guardada (voltar) ou vai ao topo. O destaque do índice (Índice
  // RI-1107) rola até o card depois, no efeito da TELA-004
  useLayoutEffect(() => {
    // RI-2307/CA-2311: o Capítulo também reabre na posição em que foi deixado
    window.scrollTo(0, restaurar.current || rota.tela === 'capitulo' ? (posicoes.current[window.location.hash] ?? 0) : 0)
    restaurar.current = false
  }, [rota])

  // Correção de redação RI-902: sair da TELA-010 (seta ou Voltar do navegador) esquece a origem; voltar a ela por
  // outro caminho (Avançar do navegador, rota digitada) cai na regra "sem origem"
  useEffect(() => {
    if (rota.tela !== 'corrigir') corrigirDoApp.current = false
  }, [rota])

  // Seção novo layout RI-1410: abrir outra seção descarta os filtros guardados
  useEffect(() => {
    if (rota.tela !== 'capitulo') return
    const chave = `${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}`
    setCapituloFiltros((f) => (f && f.chave !== chave ? null : f))
  }, [rota])

  // RI-1405/RI-1422: status escolhidos nas seções de uma matéria (nome da seção → status), para a TELA-003 e o índice
  const statusDaCaderno = (turmaId, disciplinaId, cadernoNome) => {
    const prefixo = `${turmaId}/${disciplinaId}/${cadernoNome}/`
    return Object.fromEntries(
      Object.entries(capituloStatus).filter(([k]) => k.startsWith(prefixo)).map(([k, v]) => [k.slice(prefixo.length), v]),
    )
  }

  // Seção RI-304: ir para a TELA-002 ou o Hub descarta o estado guardado da TELA-003 (Home RI-1805: a Home também)
  // Rodada 2 RI-2602: a origem "hub de atividades" só vale enquanto se está na cadeia da Gestão; fora dela
  // (Hubs, Home, Visão geral, Caderno, Capítulo) é esquecida, e a Gestão aberta por endereço volta a ser "Turmas"
  useEffect(() => {
    if (['hub', 'turma', 'serie', 'home', 'recursos', 'relatorios', 'atividades', 'caderno', 'capitulo'].includes(rota.tela)) {
      veioDoHubAtividades.current = false
      veioDaVisaoGeral.current = false
    }
  }, [rota])

  // C-42: endereço antigo da Lista do Lab (`#/atividades/laboratorio-de-redacao`) → Recursos filtrado no Lab
  useEffect(() => {
    if (rota.tela !== 'listaLabAntiga') return
    filtrarRecursosNoLab()
    window.location.replace('#/recursos')
  }, [rota])

  useEffect(() => {
    if (rota.tela === 'hub' || rota.tela === 'turma' || rota.tela === 'serie' || rota.tela === 'atividades' || rota.tela === 'home' || rota.tela === 'recursos') setMatEstado(null)
  }, [rota])

  const abrirCapitulo = (turmaId, disciplinaId, cadernoNome, capituloNome) => {
    veioDaCaderno.current = true
    window.location.hash = hashCapitulo(turmaId, cadernoIdDe(cadernoNome), capituloNome)
  }
  // RI-2301: escolher outro capítulo no índice lateral troca a TELA-004 no histórico (a seta continua levando ao Caderno)
  const irParaCapitulo = (turmaId, cadernoNome, capituloNome) => {
    window.location.replace(hashCapitulo(turmaId, cadernoIdDe(cadernoNome), capituloNome))
  }
  // Seção RI-304: a seta volta à TELA-003; com histórico do app usa o mesmo caminho do botão Voltar do navegador
  const voltarACaderno = comoVoltar((turmaId, disciplinaId, cadernoNome) => {
    if (veioDaCaderno.current) {
      veioDaCaderno.current = false
      window.history.back()
      return
    }
    window.location.hash = hashCaderno(turmaId, cadernoIdDe(cadernoNome))
  })
  const abrirAtividade = (rota, atividadeNome) => {
    veioDaCapitulo.current = true
    veioDaGestao.current = false
    window.location.hash = hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, atividadeNome)
  }
  // Proposta RI-402: a seta volta à TELA-004; com histórico do app usa o mesmo caminho do botão Voltar do navegador
  const voltarACapitulo = comoVoltar((rota) => {
    if (veioDaGestao.current) {
      veioDaGestao.current = false
      window.history.back()
      return
    }
    if (veioDaCapitulo.current) {
      veioDaCapitulo.current = false
      window.history.back()
      return
    }
    window.location.hash = hashCapitulo(rota.turmaId, rota.cadernoId, rota.capituloNome)
  })
  // Gestão RI-501/RI-506/RI-518: TELA-005 → TELA-006 (botão "Gerenciar atividade") e TELA-006 → TELA-005 na proposta
  const abrirGestao = (rota) => {
    const daVisaoGeral = veioDaVisaoGeral.current // vem marcado pela linha da Visão geral; qualquer outro caminho o apaga
    veioDoHubAtividades.current = false // RI-823: a origem "hub" é limpa ao abrir a Gestão pela TELA-005
    veioDaVisaoGeral.current = daVisaoGeral
    veioDaAtividade.current = !rota.itemInicial && !daVisaoGeral
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/gestao`
  }
  // Hub de Atividades RI-821/RI-823: a linha abre a TELA-006 da turma de referência; o breadcrumb passa a voltar ao hub
  const abrirGestaoDoHub = (href) => {
    veioDoHubAtividades.current = true
    veioDaAtividade.current = false
    window.location.hash = href
  }
  const voltarDaGestao = (rota) => {
    if (veioDaVisaoGeral.current) { veioDaVisaoGeral.current = false; window.history.back(); return } // RI-2201: volta à Visão geral
    if (veioDoHubAtividades.current) {
      window.location.hash = '#/atividades' // o estado do hub vem do App.jsx (RI-803)
      return
    }
    voltarAAtividade(rota)
  }
  const abrirProposta = (rota) => {
    veioDaCapitulo.current = false
    veioDaGestao.current = true // a TELA-005 agora vem da TELA-006: a seta volta à tela anterior (a TELA-006)
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/proposta`
  }
  // Gestão RI-502: o breadcrumb leva à TELA-005 da mesma atividade, sempre no estado inicial
  const voltarAAtividade = (rota) => {
    if (veioDaAtividade.current) {
      veioDaAtividade.current = false
      window.history.back()
      return
    }
    window.location.hash = hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)
  }
  // Aplicar RI-601/RI-612: os 4 "Aplicar" abrem a TELA-007; seta, "Cancelar" e Voltar do navegador voltam à origem, sem salvar
  const abrirAplicar = (rota) => {
    veioDoApp.current = true
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/agendar`
  }
  const voltarDeAplicar = comoVoltar((rota) => {
    if (veioDoApp.current) {
      veioDoApp.current = false
      window.history.back()
      return
    }
    // aberta direto (sem origem): volta para a TELA-006 da mesma atividade
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/gestao`
  })
  // Correção de redação RI-901/RI-902: os 3 "Corrigir" abrem a TELA-010; a seta e o Voltar do navegador voltam à origem
  const abrirCorrigir = (rota) => {
    corrigirDoApp.current = true
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/corrigir`
  }
  const voltarDeCorrigir = comoVoltar((rota) => {
    if (corrigirDoApp.current) {
      window.history.back()
      return
    }
    // aberta direto (sem origem): vai para a TELA-006 da mesma atividade
    window.location.hash = `${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/gestao`
  })
  // Ajustes gerais RI-1015/RI-1031/RI-1033: a TELA-002 e a TELA-004 abrem as telas da atividade pela linha, pelo "Aplicar"
  // do card e pelo menu "Mais ações". A seção e a matéria vêm da própria atividade; voltar usa o histórico (a tela de
  // origem reabre como estava: TELA-002 pelo estado elevado, TELA-004 pela memória da seção)
  const rotaDaAtividade = (turmaId, disciplinaId, a) => (
    { turmaId, disciplinaId, cadernoNome: a.caderno, capituloNome: a.capitulo, atividadeNome: a.nome }
  )
  const executarAcao = (id, rota) => {
    if (id === 'aplicar') abrirAplicar(rota)
    else if (id === 'corrigir') abrirCorrigir(rota)
    else if (id === 'gerenciar') abrirGestao(rota)
  }
  const voltarAoHub = () => { window.location.hash = '#/turmas' } // Home RI-1806
  // Rodada 2 (doc 13, C-42): a Lista do Laboratório (TELA-014) saiu. O atalho do Hub de Atividades abre o Hub de Recursos
  // só com o filtro Disciplina = Laboratório de Redação (busca e demais filtros limpos)
  const filtrarRecursosNoLab = () => setRecursos((e) => ({ ...e, filtroSel: {}, discs: [LAB], termo: '', resultadosN: ESTADO_PADRAO_RECURSOS.resultadosN }))
  const abrirLabEmRecursos = () => { filtrarRecursosNoLab(); window.location.hash = '#/recursos' }
  const voltarATurma = (turmaId) => { window.location.hash = hashTurma(turmaId) }

  // Home RI-1801: página inicial; o estado dos hubs continua guardado aqui no App (RI-1805)
  if (rota.tela === 'home') return <Tela013Home />
  if (rota.tela === 'relatorios') return <Tela018Relatorios />

  // C-42: o endereço antigo da Lista do Lab abre Recursos filtrado (troca a entrada no histórico; ver efeito acima)
  if (rota.tela === 'listaLabAntiga') return null

  // Proposta RI-402: visibilidade (capituloMemoria), status, filtros e estado da TELA-003 (matEstado) não são descartados aqui
  // Hub de Atividades RI-806
  if (rota.tela === 'atividades') {
    return (
      <Tela009HubAtividades
        busca={hubBusca} setBusca={setHubBusca}
        filtros={hubFiltros} setFiltros={setHubFiltros}
        ordenacao={hubOrdenacao} setOrdenacao={setHubOrdenacao}
        limite={hubLimite} setLimite={setHubLimite}
        pagina={hubPagina} setPagina={setHubPagina}
        card={hubCard} setCard={setHubCard}
        onAbrirLinha={abrirGestaoDoHub}
        onAbrirLab={abrirLabEmRecursos}
      />
    )
  }

  if (rota.tela === 'atividade') {
    const chave = `${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}`
    return (
      <Tela005Proposta
        key={`${chave}/${rota.atividadeNome}/${rota.itemInicial ?? ''}`}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        capituloNome={rota.capituloNome}
        atividadeNome={rota.atividadeNome}
        memoria={capituloMemoria[chave]}
        onVoltar={() => voltarACapitulo(rota)}
        itemInicial={rota.itemInicial}
        onAbrirGestao={() => abrirGestao(rota)}
        onAbrirAplicar={() => abrirAplicar(rota)}
        onAbrirCorrigir={() => abrirCorrigir(rota)}
      />
    )
  }

  if (rota.tela === 'corrigir') {
    return (
      <Tela010Correcao
        key={`${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}/${rota.atividadeNome}`}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        capituloNome={rota.capituloNome}
        atividadeNome={rota.atividadeNome}
        onVoltar={() => voltarDeCorrigir(rota)}
      />
    )
  }

  if (rota.tela === 'aplicar') {
    return (
      <Tela007Aplicar
        key={`${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}/${rota.atividadeNome}`}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        capituloNome={rota.capituloNome}
        atividadeNome={rota.atividadeNome}
        onVoltar={() => voltarDeAplicar(rota)}
        onSalvo={(n) => {
          setToastApp({ id: Date.now(), icone: 'agenda', titulo: 'Atividade agendada', arquivo: `Agendada para ${n === 1 ? '1 turma' : `${n} turmas`}.` })
          // Rodada 2 (C-56): salvar leva sempre à TELA-006 da atividade; a entrada da TELA-007 é trocada, então o Voltar do navegador pula o formulário
          veioDoApp.current = false
          veioDoHubAtividades.current = false
          veioDaVisaoGeral.current = false
          veioDaAtividade.current = false
          window.location.replace(`${hashAtividade(rota.turmaId, rota.disciplinaId, rota.cadernoNome, rota.capituloNome, rota.atividadeNome)}/gestao`)
        }}
      />
    )
  }

  if (rota.tela === 'gestao') {
    return (
      <Tela006Gestao
        menuAtivo={veioDoHubAtividades.current ? 'Atividades' : 'Turmas'}
        key={`${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}/${rota.atividadeNome}`}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        capituloNome={rota.capituloNome}
        atividadeNome={rota.atividadeNome}
        onVoltar={() => voltarDaGestao(rota)}
        onSetaVoltar={comoVoltar(() => voltarDaGestao(rota))}
        onAbrirProposta={() => abrirProposta(rota)}
        onAbrirAplicar={() => abrirAplicar(rota)}
        onAbrirCorrigir={() => abrirCorrigir(rota)}
      />
    )
  }

  if (rota.tela === 'capitulo') {
    const chave = `${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}/${rota.capituloNome}`
    return (
      <Tela004Capitulo
        key={chave}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        capituloNome={rota.capituloNome}
        memoria={capituloMemoria[chave]}
        onMudarMemoria={(mem) => setCapituloMemoria((m) => ({ ...m, [chave]: mem }))}
        statusCapitulos={statusDaCaderno(rota.turmaId, rota.disciplinaId, rota.cadernoNome)}
        onMudarStatus={(status) => {
          setCapituloStatus((m) => ({ ...m, [chave]: status }))
          setCapituloConcluidoEm((m) => { const { [chave]: _, ...resto } = m; return status === 'Concluído' ? { ...resto, [chave]: dataDeHoje() } : resto })
        }}
        concluidoEm={capituloConcluidoEm[chave]}
        onVoltar={() => voltarACaderno(rota.turmaId, rota.disciplinaId, rota.cadernoNome)}
        onAbrirAtividade={(nome) => abrirAtividade(rota, nome)}
        onAcao={(id, nome) => executarAcao(id, { ...rota, atividadeNome: nome })}
        onToast={setToastApp}
        filtros={capituloFiltros?.chave === chave ? capituloFiltros : FILTROS_PADRAO_CAPITULO}
        onFiltros={(f) => setCapituloFiltros({ ...f, chave })}
        onIrParaCapitulo={(nome) => irParaCapitulo(rota.turmaId, rota.cadernoNome, nome)}
      />
    )
  }

  if (rota.tela === 'caderno') {
    // Matéria RI-202: abrir outra matéria (ou a mesma de novo) sempre começa do zero.
    // Seção RI-304: ao voltar da TELA-004 da mesma matéria, restaura o estado guardado.
    const chaveCaderno = `${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}`
    const padrao = estadoPadraoCaderno(rota.disciplinaId) // RI-1912: Laboratório começa com o painel fechado
    const estado = matEstado?.chave === chaveCaderno ? matEstado : padrao
    return (
      <Tela003Caderno
        key={`${rota.turmaId}/${rota.disciplinaId}/${rota.cadernoNome}`}
        turmaId={rota.turmaId}
        disciplinaId={rota.disciplinaId}
        cadernoNome={rota.cadernoNome}
        aba={rota.aba}
        statusCapitulos={statusDaCaderno(rota.turmaId, rota.disciplinaId, rota.cadernoNome)}
        onMudarStatusCapitulo={(capituloNome, status) => setCapituloStatus((m) => ({ ...m, [`${chaveCaderno}/${capituloNome}`]: status }))}
        onVoltarHub={voltarAoHub}
        onSetaVoltar={comoVoltar(() => voltarATurma(rota.turmaId))}
        estado={estado}
        onMudarEstado={(patch) => setMatEstado((e) => ({ ...(e?.chave === chaveCaderno ? e : padrao), ...patch, chave: chaveCaderno }))}
        onAbrirCapitulo={(capituloNome) => abrirCapitulo(rota.turmaId, rota.disciplinaId, rota.cadernoNome, capituloNome)}
        onToast={setToastApp}
      />
    )
  }

  // Rodada 2 (TELA-017): Visão geral da série, aberta pelo nome da série no Hub de Turmas
  if (rota.tela === 'serie') return <Tela017VisaoGeralSerie key={rota.serie} serie={rota.serie} onVoltarHub={voltarAoHub} />
  // Rodada 2 RI-2201 (TELA-015): a linha do Lab abre a Gestão no caminho novo; a seta e o Voltar do navegador voltam à Visão geral
  if (rota.tela === 'turma') {
    return (
      <Tela015VisaoGeralTurma
        key={rota.turmaId}
        turmaId={rota.turmaId}
        onVoltarHub={voltarAoHub}
        onSetaVoltar={comoVoltar(voltarAoHub)}
        onAbrirLinha={(a) => {
          veioDaVisaoGeral.current = true
          abrirGestao(rotaDaAtividade(rota.turmaId, a.disciplinaId, a))
        }}
      />
    )
  }
  // Rodada 2 RI-2401 (TELA-016): Hub de Recursos; no painel Detalhes do Lab, cada turma abre o caderno do Lab dela
  if (rota.tela === 'recursos') {
    return <Tela016HubRecursos estado={recursos} setEstado={setRecursos} onAbrirHash={(h, op) => { if (op?.daPrevia) { veioDaCapitulo.current = true; veioDaGestao.current = false }; window.location.hash = h }} />
  }

  return (
    <Tela001HubTurmas
      estado={hubTurmas} setEstado={setHubTurmas}
    />
  )
}
