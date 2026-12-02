import data from '../mock-data.json'
import { ID_LAB, ID_REDACAO, gerarAtividades, visiveisNaAba, filtrarAtividades, opcoesTipo, normalizar } from './disciplina.js'

// Rodada 2 RI-2201: a Visão geral lista as atividades de todos os cadernos da turma (Lab, Redação e Língua Portuguesa),
// com a disciplina como coluna e como filtro (a antiga TELA-002 era por disciplina)
const ORDEM_DISCIPLINAS = [ID_LAB, ID_REDACAO]
const disciplinasEmOrdem = () => [
  ...ORDEM_DISCIPLINAS.map((id) => data.disciplinas.find((d) => d.id === id)),
  ...data.disciplinas.filter((d) => !ORDEM_DISCIPLINAS.includes(d.id)),
]

export function atividadesDaTurma(turma) {
  return disciplinasEmOrdem().flatMap((d) => gerarAtividades(turma, d).map((a) => ({
    ...a,
    disciplinaId: d.id, disciplinaNome: d.nome, disciplinaCor: d.cor, disciplinaCorIcone: d.corIcone, disciplinaIcone: d.icone,
    chave: `${d.id}|${a.id}`,
  })))
}

export const opcoesDisciplinaTurma = () => disciplinasEmOrdem().map((d) => d.nome)
export const opcoesTipoTurma = () => [...new Set(data.disciplinas.flatMap(opcoesTipo))]

export const FILTROS_PADRAO_TURMA = { tipo: [], periodo: null, disciplina: [] }
export const ehPadraoTurma = (busca, f) => busca === '' && f.tipo.length === 0 && f.periodo === null && f.disciplina.length === 0

// RI-2201: busca e chips (Tipo, Período e Disciplina) sobre as atividades visíveis na aba
export function filtrarAtividadesDaTurma(todas, busca, f) {
  const base = filtrarAtividades(todas, busca, { tipo: f.tipo, periodo: f.periodo, docente: [] })
  return f.disciplina.length ? base.filter((a) => f.disciplina.includes(a.disciplinaNome)) : base
}
export const visiveisDaTurma = visiveisNaAba

export const compararDisciplina = (a, b) => normalizar(a.disciplinaNome).localeCompare(normalizar(b.disciplinaNome))
