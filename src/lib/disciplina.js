import { aplicacaoDa, envioDe, notasDe } from './aplicacoes.js'
import marca from '../marca.js'

// PAD-103: data de hoje fixa (terça, 20/10/2026)
export const HOJE = new Date(2026, 9, 20)

export const TIPOS = ['Simulado', 'Prova', 'Lista de exercícios', 'Trabalho']
export const TIPO_REDACAO = 'Proposta de redação'
export const ID_LAB = 'Laboratório de Redação'
export const ID_REDACAO = 'Redação'

// RI-113: opções do chip "Tipo de atividade" — só "Proposta de redação" no Laboratório
export function opcoesTipo(disciplina) {
  return disciplina.id === ID_LAB ? [TIPO_REDACAO] : TIPOS
}
const SUBTITULOS_TIPO = {
  Simulado: '45 questões',
  Prova: '20 questões',
  'Lista de exercícios': '10 questões',
  Trabalho: 'Trabalho dissertativo',
}
// Gestão RI-519 + Rodada 2 RI-2507: "Aguardando correção" só existe nas combinações com o dado interno
// `aguardandoCorrecao` da turma (lista de disciplinas). O sinal não aparece mais na interface (RI-2107); só o gerador o lê
export const STATUS_AGUARDANDO = 'Aguardando correção'
export const aguardaCorrecao = (turma, disciplina) => turma.aguardandoCorrecao.includes(disciplina.id)
const SEQUENCIA_STATUS = ['Em andamento', 'Finalizada', 'Agendada', 'Criada', 'Finalizada', 'Agendada']
// Rodada 2 RI-2504/PAD-2105: o Lab não tem "Criada"; no lugar do k % 6 = 3 e 5 do ciclo antigo ficam "Agendada" e
// "Não agendada" (Oculto para a turma). Igual em todas as turmas
export const STATUS_NAO_AGENDADA = 'Não agendada'
const SEQUENCIA_STATUS_LAB = ['Em andamento', 'Finalizada', 'Agendada', 'Agendada', 'Finalizada', STATUS_NAO_AGENDADA]
// "Criada" (outras disciplinas) e "Não agendada" (Lab) são atividades sem agendamento
export const semAgendamento = (status) => status === 'Criada' || status === STATUS_NAO_AGENDADA

// Índice e eixos RI-1101: ordem fixa dos eixos (filtros da TELA-004 e índice da TELA-003)
export const EIXOS = ['Direitos e Cidadania', 'Educação', 'Saúde', 'Tecnologia', 'Meio Ambiente', 'Cultura', 'Trabalho']

// Ajustes gerais RI-1003/PAD-1001 + Ajustes agendamento RI-1508/RI-1513: subtítulo das propostas no Hub e na TELA-002
export const SUBTITULO_REDACAO = 'Redação ENEM • Laboratório de Redação'

function addDias(data, n) {
  const d = new Date(data)
  d.setDate(d.getDate() + n)
  return d
}

export function formatarDataCurta(d) {
  const dd = String(d.getDate()).padStart(2, '0')
  const mm = String(d.getMonth() + 1).padStart(2, '0')
  return `${dd}/${mm}`
}

// RI-116: "dd/mm – dd/mm" ou "Não agendada"; sem término (TELA-007 RI-614): "a partir de dd/mm"
export function formatarAplicacao(atividade) {
  if (!atividade.inicio) return 'Não agendada'
  if (!atividade.fim) return `a partir de ${formatarDataCurta(atividade.inicio)}`
  return `${formatarDataCurta(atividade.inicio)} – ${formatarDataCurta(atividade.fim)}`
}

function serieFormatada(turma) {
  return turma.serie.replace('Série', 'série')
}

// RI-123: janela de aplicação por status
function aplicacaoDe(status, k) {
  if (semAgendamento(status)) return { inicio: null, fim: null }
  if (status === 'Em andamento') {
    const offset = k % 3
    return { inicio: addDias(HOJE, -(1 + offset)), fim: addDias(HOJE, 3 + offset) }
  }
  if (status === 'Finalizada') {
    const inicio = addDias(HOJE, -(14 + 3 * k))
    return { inicio, fim: addDias(inicio, 4) }
  }
  // Agendada
  const inicio = addDias(HOJE, 5 + 2 * k)
  return { inicio, fim: addDias(inicio, 3) }
}

// RI-123 + Configurar aplicação RI-614: gera as atividades do mock e aplica por cima o que a TELA-007 registrou
// (status "Agendada", período, +1 aplicação, cartões e "para corrigir" zerados) e o envio de cartões da TELA-008
// (status "Aguardando correção") e, por último, o envio de notas da TELA-010 (status "Finalizada"). É o único ponto que faz isso.
export function gerarAtividades(turma, disciplina) {
  return gerarAtividadesBase(turma, disciplina).map((a) => {
    const base = { ...a, aplicacoes: semAgendamento(a.status) ? 0 : 1 }
    const reg = aplicacaoDa(turma.id, disciplina.id, a.ordem)
    const comAplicacao = !reg ? base : {
      ...base,
      status: 'Agendada',
      inicio: reg.inicio,
      fim: reg.fim,
      comHora: true,
      cartoesPendentes: 0,
      paraCorrigir: 0,
      aplicacoes: base.aplicacoes + reg.extras,
      agenda: reg.agenda,
    }
    // Enviar cartões RI-708 + Ajustes gerais RI-1038/PAD-1007: o envio (TELA-008) vira "Aguardando correção", com todas
    // as respostas para corrigir (uma por estudante da turma); período e aplicações ficam. Se já estava "Aguardando
    // correção", nada muda (a que nasce assim pelas pendências mantém as 8)
    const comEnvio = !envioDe(turma.id, disciplina.id, a.ordem) || comAplicacao.status === STATUS_AGUARDANDO
      ? comAplicacao
      : { ...comAplicacao, status: STATUS_AGUARDANDO, cartoesPendentes: 0, paraCorrigir: turma.estudantes }
    // Correção de redação RI-913: "Enviar notas" (TELA-010) vira "Finalizada", sem nada a corrigir nem cartões
    // pendentes; período e aplicações ficam
    if (!notasDe(turma.id, disciplina.id, a.ordem)) return comEnvio
    return { ...comEnvio, status: 'Finalizada', cartoesPendentes: 0, paraCorrigir: 0 }
  })
}

// RI-123: cartões só nas combinações com pendência do Hub (Ajustes gerais RI-1001)
export function gerarAtividadesBase(turma, disciplina) {
  if (disciplina.id === ID_LAB) return gerarAtividadesLab(turma, disciplina)
  if (disciplina.id === ID_REDACAO) return gerarAtividadesRedacao(turma, disciplina)

  const cadernos = disciplina.cadernos
  const n = cadernos.length
  const total = Math.max(6, n * 2)
  const temAlerta = aguardaCorrecao(turma, disciplina)
  const serie = serieFormatada(turma)

  let primeiraFinalizada = true
  const atividades = []
  for (let k = 0; k < total; k++) {
    const caderno = cadernos[k % n]
    const tipo = TIPOS[k % 4]
    let status = SEQUENCIA_STATUS[k % 6]
    const unidade = 1 + Math.floor(k / n)
    const docente = caderno.professores[0] ?? null
    const { inicio, fim } = aplicacaoDe(status, k)

    let cartoesPendentes = 0
    let paraCorrigir = 0
    if (temAlerta) {
      if (status === 'Em andamento') cartoesPendentes = 12
      if (status === 'Finalizada' && primeiraFinalizada) {
        // Gestão RI-519: a 1ª "Finalizada" vira "Aguardando correção", com a mesma janela e as 8 respostas a corrigir
        status = STATUS_AGUARDANDO
        paraCorrigir = 8
        primeiraFinalizada = false
      }
    }

    atividades.push({
      id: `${disciplina.id}-${turma.id}-${k}`,
      ordem: k,
      nome: `${tipo} | ${caderno.nome} | ${serie} | Unidade ${unidade}`,
      subtitulo: SUBTITULOS_TIPO[tipo],
      tipo,
      caderno: caderno.nome,
      unidade,
      docente,
      status,
      inicio,
      fim,
      cartoesPendentes,
      paraCorrigir,
    })
  }
  return atividades
}

// Laboratório: quantas das 5 atividades "Em andamento" (k = 0, 6, 12, 18, 24) ficam "Cartões pendentes" em cada turma
// (decisão do usuário: varia de 0 a 3). As demais viram "Aguardando correção". O alerta do Hub continua pelas flags do mock
const CARTOES_PENDENTES_LAB = {
  't-1a': 3, 't-1b': 0, 't-1c': 2, 't-2a': 1, 't-2b': 3, 't-2c': 0, 't-2d': 2, 't-3a': 1, 't-3b': 3, 't-3c': 0, 't-3d': 2,
}

// Ajustes gerais RI-1002: 30 atividades (blocos de 10 por seção, `ordem` = índice), status pelo ciclo de 6 do Lab (`ordem` mod 6, SEQUENCIA_STATUS_LAB, Rodada 2 RI-2504), docente = Carlos Nunes
function gerarAtividadesLab(turma, disciplina) {
  // Tematização RI-1206/RI-1208: nomes, eixos e nome da 3ª seção vêm da marca; o resto da regra é o mesmo nas duas
  const capitulos = ['Temas em tendência', 'Banco de propostas', marca.nomeCapituloRedacao(turma)]
  const docentes = disciplina.cadernos[0].professores
  const temAlerta = aguardaCorrecao(turma, disciplina)

  let primeiraFinalizada = true
  return marca.atividadesRedacao.map(({ nome, eixo }, k) => {
    let status = SEQUENCIA_STATUS_LAB[k % 6]
    let { inicio, fim } = aplicacaoDe(status, k)

    // Gestão RI-519: mesma regra de "Aguardando correção" da k=1 das outras disciplinas
    let cartoesPendentes = 0
    let paraCorrigir = 0
    // Laboratório: as primeiras "Em andamento" da turma (CARTOES_PENDENTES_LAB) têm 12 cartões pendentes; as outras
    // viram "Aguardando correção", com 8 para corrigir e a janela de uma "Finalizada"
    if (status === 'Em andamento') {
      if (k / 6 < (CARTOES_PENDENTES_LAB[turma.id] ?? 0)) cartoesPendentes = 12
      else {
        status = STATUS_AGUARDANDO
        paraCorrigir = 8
        ;({ inicio, fim } = aplicacaoDe('Finalizada', k))
      }
    }
    if (temAlerta) {
      if (status === 'Finalizada' && primeiraFinalizada) {
        status = STATUS_AGUARDANDO
        paraCorrigir = 8
        primeiraFinalizada = false
      }
    }
    return {
      id: `${disciplina.id}-${turma.id}-${k}`,
      ordem: k,
      nome,
      eixo,
      subtitulo: SUBTITULO_REDACAO,
      tipo: TIPO_REDACAO,
      caderno: disciplina.cadernos[0].nome,
      capitulo: capitulos[Math.floor(k / 10)],
      docente: docentes[k % docentes.length], // Rodada 2 PAD-2106: só Carlos Nunes
      status,
      inicio,
      fim,
      cartoesPendentes,
      paraCorrigir,
    }
  })
}

// Rodada 2 RI-2505/PAD-2110: Redação tem 3 atividades-base por turma (doc 06) e, na 2ª Série B, a Prova bimestral com
// cartões pendentes. Nunca gera "Aguardando correção" (RI-2507). O nome leva a série da própria turma
function gerarAtividadesRedacao(turma, disciplina) {
  const serie = serieFormatada(turma)
  const docente = disciplina.cadernos[0].professores[0]
  const itens = [...disciplina.atividadesBase, ...(disciplina.atividadesExtras[turma.id] ?? [])]
  return itens.map((item, k) => {
    const { inicio, fim } = aplicacaoDe(item.status, k)
    return {
      id: `${disciplina.id}-${turma.id}-${k}`,
      ordem: k,
      nome: `${item.nome} | ${serie}`,
      subtitulo: SUBTITULOS_TIPO[item.tipo],
      tipo: item.tipo,
      caderno: disciplina.cadernos[0].nome,
      unidade: null,
      docente,
      status: item.status,
      inicio,
      fim,
      cartoesPendentes: item.cartoesPendentes ?? 0,
      paraCorrigir: 0,
    }
  })
}

// Ajustes Gestão cartões RI-1708/PAD-1701 (v1.1): rótulo de status mostrado nas telas. "Em andamento" com cartões
// pendentes aparece como "Cartões pendentes" (laranja); no Laboratório de Redação ("Proposta de redação") toda
// "Em andamento" aparece assim, porque as duas têm as mesmas regras. O dado continua "Em andamento" (Hub, TELA-003,
// TELA-004 e cards não mudam)
export const STATUS_CARTOES_PENDENTES = 'Cartões pendentes'
export function rotuloDoStatus(atividade) {
  if (atividade.status !== 'Em andamento') return atividade.status
  return atividade.cartoesPendentes > 0 || atividade.tipo === TIPO_REDACAO ? STATUS_CARTOES_PENDENTES : atividade.status
}

// Gestão (v-bump): ordenação por status — Criada, Agendada, Em andamento, Cartões pendentes, Aguardando correção, Finalizada
const RANK_STATUS = { Criada: 0, [STATUS_NAO_AGENDADA]: 0, Agendada: 1, 'Em andamento': 2, [STATUS_CARTOES_PENDENTES]: 3, [STATUS_AGUARDANDO]: 4, Finalizada: 5 }

export const normalizar = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

// "—" (sem valor) sempre no fim, nas duas direções
function compararComNulos(valorA, valorB, compararValores, decrescente) {
  if (valorA == null && valorB == null) return 0
  if (valorA == null) return 1
  if (valorB == null) return -1
  const resultado = compararValores(valorA, valorB)
  return decrescente ? -resultado : resultado
}

// RI-117: ordenação por coluna. Sem coluna, volta à ordem padrão (a do conjunto de dados)
export function ordenarAtividades(atividades, coluna, direcao) {
  if (!coluna) return [...atividades].sort((a, b) => a.ordem - b.ordem)
  const decrescente = direcao === 'desc'
  const comparadores = {
    nome: (a, b) => compararComNulos(a.nome, b.nome, (x, y) => normalizar(x).localeCompare(normalizar(y)), decrescente),
    disciplina: (a, b) => {
      const r = normalizar(a.disciplinaNome ?? '').localeCompare(normalizar(b.disciplinaNome ?? ''))
      return decrescente ? -r : r
    },
    docente: (a, b) => compararComNulos(a.docente, b.docente, (x, y) => normalizar(x).localeCompare(normalizar(y)), decrescente),
    aplicacao: (a, b) => compararComNulos(a.inicio, b.inicio, (x, y) => x - y, decrescente),
    status: (a, b) => {
      const resultado = RANK_STATUS[rotuloDoStatus(a)] - RANK_STATUS[rotuloDoStatus(b)]
      return decrescente ? -resultado : resultado
    },
  }
  return [...atividades].sort(comparadores[coluna])
}

// RI-113 + Ajustes agendamento RI-1512: período de agendamento (data de hoje fixa — PAD-103). Sem "Não agendada":
// só as Criadas eram "Não agendada" e elas não aparecem na aba (o Hub mantém as 4 opções)
export const PERIODOS = ['Esta semana', 'Este mês', 'Próximo mês']

const JANELAS_PERIODO = {
  'Esta semana': [new Date(2026, 9, 19), new Date(2026, 9, 25)],
  'Este mês': [new Date(2026, 9, 1), new Date(2026, 9, 31)],
  'Próximo mês': [new Date(2026, 10, 1), new Date(2026, 10, 30)],
}

function atividadeNoPeriodo(atividade, periodo) {
  if (!atividade.inicio) return false
  const [ini, fim] = JANELAS_PERIODO[periodo]
  return atividade.inicio <= fim && (atividade.fim ?? new Date(8.64e15)) >= ini // sem término: aberta
}

export const FILTROS_PADRAO_ATIVIDADES = { tipo: [], periodo: null, docente: [] }

export function ehPadraoAtividades(busca, filtros) {
  return busca === '' && filtros.tipo.length === 0 && filtros.periodo === null && filtros.docente.length === 0
}

// RI-110 (busca) E RI-112 (filtros — Tipo e Docente combinam OU; filtros diferentes combinam E)
export function filtrarAtividades(atividades, busca, filtros) {
  const q = normalizar(busca.trim())
  return atividades.filter((a) => {
    if (q && !normalizar(a.nome).includes(q)) return false
    if (filtros.tipo.length && !filtros.tipo.includes(a.tipo)) return false
    if (filtros.periodo && !atividadeNoPeriodo(a, filtros.periodo)) return false
    if (filtros.docente.length && !(a.docente && filtros.docente.includes(a.docente))) return false
    return true
  })
}

// Ajustes agendamento RI-1509/RI-1510: a aba Atividades não mostra "Criada" nem "Em andamento" (só nela; as outras
// telas continuam com todas). Ajustes Gestão cartões RI-1708: as "Cartões pendentes" aparecem (o rótulo decide)
// Rodada 2 RI-2201/RI-2504: "Não agendada" (só o Lab a gera) também fica fora; aparece só no Capítulo
const STATUS_FORA_DA_ABA = ['Criada', STATUS_NAO_AGENDADA, 'Em andamento']
export function visiveisNaAba(atividades) {
  return atividades.filter((a) => !STATUS_FORA_DA_ABA.includes(rotuloDoStatus(a)))
}

// Ajustes de interação RI-1908: linhas que cada card de status mostra na aba Atividades ("Em andamento" nunca tem linha)
const LINHA_DO_CARD = {
  cartoesPendentes: (a, ehLab) => (ehLab ? rotuloDoStatus(a) === STATUS_CARTOES_PENDENTES : a.cartoesPendentes > 0),
  paraCorrigir: (a) => a.paraCorrigir > 0,
  Agendadas: (a) => a.status === 'Agendada',
  Finalizadas: (a) => a.status === 'Finalizada',
  'Em andamento': () => false,
}
export function filtrarPorCardDisciplina(atividades, card, disciplina) {
  if (!card) return atividades
  const ehLab = disciplina.id === ID_LAB
  return atividades.filter((a) => LINHA_DO_CARD[card](a, ehLab))
}

// RI-115 + Ajustes agendamento RI-1511: cards de status, calculados sobre as atividades recebidas (já filtradas, com as
// escondidas). "Cartões pendentes" e "Para corrigir" somam todas (batem com o alerta do Hub); "Agendadas" e
// "Finalizadas" contam as linhas visíveis; "Em andamento" fica em 0 e não há card "Criadas"
export function calcularCardsStatus(atividades) {
  const base = { cartoesPendentes: 0, paraCorrigir: 0, Agendadas: 0, 'Em andamento': 0, Finalizadas: 0 }
  const chavePorStatus = { Agendada: 'Agendadas', Finalizada: 'Finalizadas' }
  for (const a of atividades) {
    // Laboratório (decisão do usuário): o card conta as atividades em "Cartões pendentes", como o Hub de atividades
    base.cartoesPendentes += a.tipo === TIPO_REDACAO ? Number(rotuloDoStatus(a) === STATUS_CARTOES_PENDENTES) : a.cartoesPendentes
    base.paraCorrigir += a.paraCorrigir
    // "Aguardando correção" não entra em nenhum card de status (só em "Para corrigir")
    if (chavePorStatus[a.status]) base[chavePorStatus[a.status]] += 1
  }
  return base
}
