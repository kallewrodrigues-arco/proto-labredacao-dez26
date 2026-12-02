import data from '../mock-data.json'
import { HOJE, TIPO_REDACAO, STATUS_AGUARDANDO, gerarAtividades, normalizar } from './disciplina.js'
import { calendarioDe } from './gestao.js'
import { hashAtividade } from './atividade.js'
import marca from '../marca.js'

// TELA-009 RI-826 (v2.0): a lista é a tabela de "Conteúdo" (9 atividades fixas no mock). Só as linhas de proposta de redação
// (2 a 4) são derivadas de `gerarAtividades` (RI-822); nenhuma outra regra de geração é criada.
const hub = data.atividadesHub

export const ANO_PADRAO = hub.opcoes.ano[0]
export const OPCOES_ANO = hub.opcoes.ano
// Tematização RI-1205: o mock guarda o tipo de avaliação da marca como "Avaliação {marca} Educação"
const comMarca = (texto) => texto?.replaceAll('{marca}', marca.nome)
export const OPCOES_TIPO = hub.opcoes.tipos.map(comMarca)
export const OPCOES_TURMA = data.turmas.map((t) => t.nome)
export const OPCOES_DISCIPLINA = data.disciplinas.map((d) => d.nome)
export const PERIODOS_HUB = ['Esta semana', 'Este mês', 'Próximo mês', 'Não agendada']
// RI-819 (v2.1, PAD-814): 10, 25 e 50 só no hub; as outras telas continuam com `data.itensPorPagina`
export const ITENS_POR_PAGINA = hub.itensPorPagina

// RI-827: sem filtro Docente (visão do professor)
export const FILTROS_PADRAO_HUB = { ano: ANO_PADRAO, tipo: [], periodo: null, turma: [], disciplina: [] }

// RI-816: rótulos de status do hub. "Aguardando correção" das TELAs 002 a 006 vira "Para corrigir" (linha 2) ou
// "Cartões pendentes" (linha 3, `rotuloAguardando` no mock); fora disso, o rótulo normal (RI-822)
export const RANK_ROTULO = { Criada: 0, 'Não agendada': 0, Agendada: 1, 'Em andamento': 2, 'Cartões pendentes': 3, 'Para corrigir': 4, Finalizada: 5 }
const CARD_POR_ROTULO = {
  'Cartões pendentes': 'cartoesPendentes', 'Para corrigir': 'paraCorrigir', Criada: 'criadas', 'Não agendada': 'criadas',
  Agendada: 'agendadas', 'Em andamento': 'emAndamento', Finalizada: 'finalizadas',
}

const turmaPorId = Object.fromEntries(data.turmas.map((t) => [t.id, t]))
const disciplinaRedacao = data.disciplinas.find((d) => d.id === 'Laboratório de Redação')

function lerData(texto) {
  return texto ? new Date(texto) : null
}

// RI-822: linha ligada à atividade real do gerador — nome, status e período nunca escritos à mão
function linhaLigada(l) {
  const { turmaId, ordem } = l.ligacao
  const atividade = gerarAtividades(turmaPorId[turmaId], disciplinaRedacao).find((a) => a.ordem === ordem)
  const rotulo = atividade.status === STATUS_AGUARDANDO
    ? (l.rotuloAguardando ?? 'Para corrigir')
    : atividade.status
  return {
    n: l.n,
    nome: atividade.nome,
    subtitulo: atividade.subtitulo,
    tipo: atividade.tipo,
    disciplina: l.disciplina,
    aplicacao: atividade.inicio ? 'redacao' : null, // PAD-808: ícone computer-paper do design system
    inicio: atividade.inicio,
    fim: atividade.fim,
    comHora: atividade.comHora,
    turmas: l.turmas,
    rotulo,
    chip: l.chip ?? null,
    tag: null,
    // RI-821: a Gestão abre na turma de referência (PAD-819)
    href: `${hashAtividade(turmaId, disciplinaRedacao.id, atividade.caderno, atividade.capitulo, atividade.nome)}/gestao`,
  }
}

function linhaFixa(l) {
  return {
    n: l.n,
    nome: l.nome,
    subtitulo: l.subtitulo,
    tipo: comMarca(l.tipo),
    disciplina: l.disciplina,
    aplicacao: l.aplicacao === 'D' ? 'digital' : l.aplicacao === 'I' ? 'impressa' : null,
    inicio: lerData(l.inicio),
    fim: lerData(l.fim),
    comHora: true,
    turmas: l.turmas,
    rotulo: l.rotulo,
    chip: l.chip ?? null,
    tag: l.tag ?? null,
    href: null,
  }
}

// Lista na ordem padrão. Chamar a cada abertura da tela: as linhas 2 a 4 refletem o que a TELA-007 e a TELA-008 registraram
export function carregarAtividadesHub() {
  return hub.linhas.map((l, i) => ({ ...(l.ligacao ? linhaLigada(l) : linhaFixa(l)), ordem: i }))
}

// RI-817: "dd/mm HHh até dd/mm HHhMM" (formato da Gestão), "a partir de ..." ou "Não agendada"
export function textoAplicacao(a) {
  if (!a.inicio) return 'Não agendada'
  return calendarioDe(a)
}

export const textoTurmas = (a) => (a.turmas.length === 1 ? '1 turma' : `${a.turmas.length} turmas`)

export const ehPadraoHub = (busca, filtros, ordenacao) =>
  busca === '' && ordenacao === null &&
  filtros.ano === ANO_PADRAO && filtros.tipo.length === 0 && filtros.periodo === null &&
  filtros.turma.length === 0 && filtros.disciplina.length === 0

// RI-812: hoje = 20/10/2026. Esta semana = 19/10 a 25/10; Este mês = 01/10 a 31/10; Próximo mês = 01/11 a 30/11
const JANELAS = {
  'Esta semana': [new Date(2026, 9, 19), new Date(2026, 9, 25, 23, 59, 59)],
  'Este mês': [new Date(2026, 9, 1), new Date(2026, 9, 31, 23, 59, 59)],
  'Próximo mês': [new Date(2026, 10, 1), new Date(2026, 10, 30, 23, 59, 59)],
}

export function noPeriodo(a, periodo) {
  if (periodo === 'Não agendada') return a.rotulo === 'Criada' || a.rotulo === 'Não agendada'
  if (!a.inicio) return false
  const [ini, fim] = JANELAS[periodo]
  return a.inicio <= fim && (a.fim ?? new Date(8.64e15)) >= ini // janela de aplicação sobreposta ao período
}

// RI-810 (v2.1, PAD-828): a busca só vale com 3 ou mais caracteres; com 1 ou 2, é como se não houvesse busca
export const MIN_BUSCA = 3
export const ESPERA_BUSCA_MS = 400
export function buscaEfetiva(busca) {
  const q = normalizar(busca.trim())
  return q.length >= MIN_BUSCA ? q : ''
}

// RI-810 e RI-811/RI-812: busca (só o nome) E filtros diferentes; dentro de um filtro múltiplo, OU
export function filtrarHub(lista, busca, f) {
  if (f.ano !== ANO_PADRAO) return [] // PAD-801: só 2026 tem atividades
  const q = buscaEfetiva(busca)
  const idsTurma = data.turmas.filter((t) => f.turma.includes(t.nome)).map((t) => t.id)
  return lista.filter((a) => {
    if (q && !normalizar(a.nome).includes(q)) return false
    if (f.tipo.length && !f.tipo.includes(a.tipo)) return false
    if (f.periodo && !noPeriodo(a, f.periodo)) return false
    if (idsTurma.length && !a.turmas.some((t) => idsTurma.includes(t))) return false
    if (f.disciplina.length && !f.disciplina.includes(a.disciplina)) return false
    return true
  })
}

// RI-814: quantidade de atividades por rótulo, sobre o resultado da busca e dos filtros (todas as páginas)
export function calcularCardsHub(lista) {
  const cards = { cartoesPendentes: 0, paraCorrigir: 0, criadas: 0, agendadas: 0, emAndamento: 0, finalizadas: 0 }
  for (const a of lista) cards[CARD_POR_ROTULO[a.rotulo]] += 1
  return cards
}

// Ajustes de interação RI-1907: o card selecionado mostra as linhas com o rótulo dele (o número do card = linhas)
const ROTULO_POR_CARD = {
  cartoesPendentes: 'Cartões pendentes', paraCorrigir: 'Para corrigir', Criadas: 'Criada',
  Agendadas: 'Agendada', 'Em andamento': 'Em andamento', Finalizadas: 'Finalizada',
}
export const filtrarPorCardHub = (lista, card) => (card ? lista.filter((a) => a.rotulo === ROTULO_POR_CARD[card]) : lista)

// RI-814 (v2.1, PAD-829): card com contagem 0 fica desabilitado; a seleção que cai a 0 é desfeita
export const cardValido = (card, valores) => (card && valores[card] > 0 ? card : null)

// RI-818: "Não agendada" fica no fim nas duas direções; empates mantêm a ordem padrão (sort estável)
function comNulosNoFim(va, vb, comparar, desc) {
  if (va == null && vb == null) return 0
  if (va == null) return 1
  if (vb == null) return -1
  return desc ? -comparar(va, vb) : comparar(va, vb)
}
const porTexto = (x, y) => normalizar(x).localeCompare(normalizar(y))

export function ordenarHub(lista, coluna, direcao) {
  const base = [...lista].sort((a, b) => a.ordem - b.ordem)
  if (!coluna) return base
  const desc = direcao === 'desc'
  const comparadores = {
    nome: (a, b) => comNulosNoFim(a.nome, b.nome, porTexto, desc),
    aplicacao: (a, b) => comNulosNoFim(a.inicio, b.inicio, (x, y) => x - y, desc),
    status: (a, b) => (desc ? -1 : 1) * (RANK_ROTULO[a.rotulo] - RANK_ROTULO[b.rotulo]),
  }
  return base.sort(comparadores[coluna])
}

// RI-819: a atividade é o item
export function paginarHub(lista, limite, pagina) {
  const total = Math.max(1, Math.ceil(lista.length / limite))
  const inicio = (pagina - 1) * limite
  return { total, itens: lista.slice(inicio, inicio + limite) }
}

export { HOJE, TIPO_REDACAO }
