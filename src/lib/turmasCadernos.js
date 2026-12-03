import data from '../mock-data.json'
import marca from '../marca.js'
import { ID_LAB, ID_REDACAO } from './disciplina.js'

// Rodada 2 RI-2503 (PAD-2101): cada turma tem os cadernos de Língua Portuguesa da sua série (um por matéria do mock), o
// caderno de Redação e o do Laboratório de Redação. Todos são compartilhados pela série, sem separar por coleção
// ("Compartilhado entre N turmas"; decisão de 01/12). O `id` do caderno vale dentro de uma turma (a rota traz
// a turma: `#/turmas/{t}/cadernos/{c}`).
const ID_LP = 'Língua Portuguesa'
export const slug = (s) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

const disciplinaPorId = Object.fromEntries(data.disciplinas.map((d) => [d.id, d]))
const turmaPorId = Object.fromEntries(data.turmas.map((t) => [t.id, t]))

// Ajuste pós-fase 4: só Gramática e Literatura entre os cadernos de LP. A Literatura usa a cor da disciplina Literatura do
// documento ICONES-E-CORES-LMS.md, hex do Figma Hub de Turmas (selo #bb3e14, card #ffe7d6); sem ícone próprio, mantém o atual
// Rodada 2 (C-59): Literatura fica oculta no Hub de Turmas e no menu lateral; os dados seguem no mock, basta recolocá-la aqui
const CADERNOS_LP = ['Gramática']
const COR_CADERNO = { Literatura: { cor: '#FFE7D6', corIcone: '#bb3e14' } }

function montar(disciplina, cadernoDados) {
  return {
    ...COR_CADERNO[cadernoDados.nome],
    id: slug(cadernoDados.nome),
    nome: cadernoDados.nome,
    disciplinaId: disciplina.id,
    professores: cadernoDados.professores,
    cor: COR_CADERNO[cadernoDados.nome]?.cor ?? disciplina.cor,
    corIcone: COR_CADERNO[cadernoDados.nome]?.corIcone ?? disciplina.corIcone,
    icone: disciplina.icone,
    compartilhado: true, // todos os cadernos são compartilhados pela série ("Compartilhado entre N turmas"); o id vale dentro de uma turma
  }
}

// Todos os cadernos de uma turma, na ordem: LP (matérias do mock), Redação, Laboratório de Redação
export function cadernosDaTurma(turma) {
  const lp = disciplinaPorId[ID_LP].cadernos.filter((c) => CADERNOS_LP.includes(c.nome)).map((c) => montar(disciplinaPorId[ID_LP], c))
  const redacao = montar(disciplinaPorId[ID_REDACAO], disciplinaPorId[ID_REDACAO].cadernos[0])
  const lab = montar(disciplinaPorId[ID_LAB], disciplinaPorId[ID_LAB].cadernos[0])
  return [...lp, redacao, lab].map((c) => ({ ...c, turmaId: turma.id, serie: turma.serie, colecao: colecaoDe(c, turma) }))
}

// Coleção: Redação e Lab seguem a regra da marca (doc 06; PAD-2101)
const colecaoDe = (_caderno, turma) => marca.colecaoDaTurma(turma)

export function cadernoDaTurma(turmaId, cadernoId) {
  const turma = turmaPorId[turmaId]
  return turma ? cadernosDaTurma(turma).find((c) => c.id === cadernoId) ?? null : null
}

// Turmas que usam o caderno: todas as turmas da série, sem separar por coleção (a turma aberta primeiro, RI-214/PAD-219)
export function turmasDoCaderno(turma, caderno) {
  if (!caderno.compartilhado) return [turma]
  const grupo = data.turmas.filter((t) => t.serie === turma.serie)
  return [turma, ...grupo.filter((t) => t.id !== turma.id)]
}

// Cards do Hub de Turmas na visão Cadernos (RI-2102): por série, um card por caderno (Gramática, Literatura, Redação e Lab), com as turmas
// que o compartilham (Redação e Lab também). Turmas de A a Z
export function cadernosDaSerie(serie) {
  const turmas = data.turmas.filter((t) => t.serie === serie)
  const cards = []
  const vistos = new Set()
  for (const turma of turmas) {
    for (const caderno of cadernosDaTurma(turma)) {
      if (!caderno.compartilhado) { cards.push({ caderno, turmas: [turma] }); continue }
      const chave = caderno.id
      if (vistos.has(chave)) continue
      vistos.add(chave)
      cards.push({ caderno, turmas: turmasDoCaderno(turma, caderno).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR')) })
    }
  }
  return cards
}
