import { SEGMENTO_PADRAO } from './hub.js'
import { gerarAtividades } from './disciplina.js'
import marca from '../marca.js'

// RI-207: as atividades da matéria são as atividades da Disciplina (RI-123) filtradas por matéria.
// Reaproveita gerarAtividades — nenhuma regra de geração é duplicada aqui.
export function atividadesDaCaderno(turma, disciplina, cadernoNome) {
  return gerarAtividades(turma, disciplina).filter((a) => a.caderno === cadernoNome)
}

// RI-211 + Rodada 2 RI-2205/RI-2301: "Proposta de redação" no Laboratório, "Unidades" nas demais
export function tituloAgrupador(disciplina) {
  return disciplina.id === 'Laboratório de Redação' ? 'Proposta de redação' : 'Unidades'
}

// Seção novo layout RI-1405/PAD-1405: status inicial de cada seção. No Laboratório, um de cada na ordem do menu
// (Temas em tendência Planejado, {coleção} Redação Em andamento, Banco de propostas Concluído); nas outras, Planejado
export const STATUS_CAPITULO = ['Planejado', 'Em andamento', 'Concluído']
export function statusInicialCapitulo(disciplina, capituloNome) {
  if (disciplina?.id !== 'Laboratório de Redação') return 'Planejado'
  if (capituloNome === 'Temas em tendência') return 'Planejado'
  if (capituloNome === 'Banco de propostas') return 'Concluído'
  return 'Em andamento'
}

// RI-207: seções (capítulos ou unidades) — cada atividade pertence à que o nome dela indica.
// Unidades crescem com k (RI-123: unidade = 1 + piso(k/N), não decrescente conforme k cresce), então a
// ordem de primeira aparição já é a ordem certa. No Laboratório, a exibição segue a ordem fixa [Temas em
// tendência, {coleção} Redação, Banco de propostas].
// Seção novo layout RI-1405: o status deixa de ser calculado; vem de `statusPorCapitulo` (nome da seção → status, escolhido
// na TELA-004 e guardado no App) ou, sem escolha, do valor inicial
export function capitulosDaCaderno(atividadesCaderno, disciplina, statusPorCapitulo = {}) {
  const grupos = new Map()
  for (const a of atividadesCaderno) {
    const chave = a.capitulo ?? `Unidade ${a.unidade}`
    if (!grupos.has(chave)) grupos.set(chave, [])
    grupos.get(chave).push(a)
  }

  const isRedacao = disciplina?.id === 'Laboratório de Redação'
  let entradas = [...grupos.entries()]
  if (isRedacao) {
    const prioridade = (nome) => (nome === 'Temas em tendência' ? 0 : nome === 'Banco de propostas' ? 2 : 1)
    entradas = entradas.sort((a, b) => prioridade(a[0]) - prioridade(b[0]))
  }

  return entradas.map(([nome, atividades]) => ({
    nome,
    atividades,
    status: statusPorCapitulo[nome] ?? statusInicialCapitulo(disciplina, nome),
  }))
}

// RI-207: finalizadas ÷ total da matéria, arredondado para inteiro
export function progressoCaderno(atividadesCaderno) {
  if (atividadesCaderno.length === 0) return 0
  const finalizadas = atividadesCaderno.filter((a) => a.status === 'Finalizada').length
  return Math.round((finalizadas / atividadesCaderno.length) * 100)
}

// RI-208: primeira seção (na ordem do acordeão) com status "Em andamento", ou null (EST-202)
export function capituloEmAndamento(capitulos) {
  return capitulos.find((s) => s.status === 'Em andamento') ?? null
}

// RI-214: turmas da mesma série e mesma coleção da turma aberta; a turma aberta vem primeiro (PAD-219).
// Tematização RI-1207: a coleção é a da marca (no COC, todas as turmas da série)
export function turmasDoCaderno(turma, todasTurmas) {
  const colecao = marca.colecaoDaTurma(turma)
  const grupo = todasTurmas.filter((t) => t.serie === turma.serie && marca.colecaoDaTurma(t) === colecao)
  return [turma, ...grupo.filter((t) => t.id !== turma.id)]
}

// RI-216: 3 itens por matéria, nesta ordem. No Laboratório de Redação, só "Orientações pedagógicas" e "Folha de rascunho"
// (decisão do usuário, v1.11)
export function exclusivosDoDocente(caderno, disciplina, turma) {
  const titulos = disciplina.id === 'Laboratório de Redação'
    ? ['Orientações pedagógicas', 'Folha de Rascunho']
    : ['Livro do professor', 'Plano de aula anual', 'Gabarito comentado']
  return titulos.map((titulo) => ({ titulo, subtitulo: `${caderno.nome} • ${turma.serie}` }))
}

// Ajustes gerais RI-1022/PAD-1014: "{n}ª série {sigla}" — a sigla vem da etapa da turma. O protótipo só tem turmas do
// Ensino Médio (Hub RI-011), então a etapa é a padrão do filtro do Hub
const SIGLA_ETAPA = { 'Ensino Médio': 'EM', 'Ensino Fundamental': 'EF' }
export function serieDaTurma(turma) {
  return `${turma.serie.replace('Série', 'série')} ${SIGLA_ETAPA[SEGMENTO_PADRAO]}`
}
