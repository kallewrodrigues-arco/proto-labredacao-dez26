import data from '../mock-data.json'
import { HOJE } from './disciplina.js'

// Configurar aplicação RI-605/RI-606: turmas agrupadas por série, na ordem do mock (série e depois letra).
// Só o Laboratório de Redação — todas as 11 turmas do mock têm a disciplina (PAD-603).
export function turmasPorSerie() {
  return data.series.map((serie) => ({
    serie,
    rotulo: serie.replace('Série', 'série'), // "1ª série" no drawer
    turmas: data.turmas.filter((t) => t.serie === serie),
  }))
}

// RI-605: os chips seguem a ordem do mock, não a ordem em que foram marcadas
export function turmasEscolhidas(ids) {
  return data.turmas.filter((t) => ids.includes(t.id))
}

export const rotuloChip = (turma) => `${turma.nome} • ${turma.estudantes} estudantes`

// ---- Campos de data e hora (RI-608) ----

const soDigitos = (v) => v.replace(/\D/g, '')

// "21102026" → "21/10/2026"; a barra só entra quando há dígito depois dela
export function mascaraData(v) {
  const d = soDigitos(v).slice(0, 8)
  if (d.length <= 2) return d
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`
}

// "1400" → "14:00"
export function mascaraHora(v) {
  const d = soDigitos(v).slice(0, 4)
  return d.length <= 2 ? d : `${d.slice(0, 2)}:${d.slice(2)}`
}

// "dd/mm/aaaa" completo e existente → Date (meia-noite local); senão null (ex.: 31/02/2026 é inválida)
export function parseData(texto) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(texto)
  if (!m) return null
  const [dia, mes, ano] = [Number(m[1]), Number(m[2]), Number(m[3])]
  const d = new Date(ano, mes - 1, dia)
  return d.getFullYear() === ano && d.getMonth() === mes - 1 && d.getDate() === dia ? d : null
}

// "hh:mm" completo entre 00:00 e 23:59 → minutos desde 00:00; senão null
export function parseHora(texto) {
  const m = /^(\d{2}):(\d{2})$/.exec(texto)
  if (!m) return null
  const [h, min] = [Number(m[1]), Number(m[2])]
  return h <= 23 && min <= 59 ? h * 60 + min : null
}

export function formatarData(d) {
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`
}

// RI-608: lista do relógio, de 30 em 30 minutos (00:00 a 23:30)
export const HORARIOS = Array.from({ length: 48 }, (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`)

export const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
export const DIAS_SEMANA = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S']
export { HOJE }

export const PERIODO_VAZIO = { dataInicial: '', horaInicial: '', dataFinal: '', horaFinal: '' }

// ---- Validação (RI-609) ----
// Roda todas as regras de um conjunto de campos e devolve um erro por campo (ou {} se estiver tudo certo).
export function validarPeriodo(p) {
  const e = {}
  const di = parseData(p.dataInicial)
  const df = parseData(p.dataFinal)
  const hi = parseHora(p.horaInicial)
  const hf = parseHora(p.horaFinal)

  // 1 e 2: obrigatórios
  if (!p.dataInicial) e.dataInicial = 'Informe a data inicial'
  if (!p.horaInicial) e.horaInicial = 'Informe a hora inicial'
  // 3: data incompleta ou inexistente
  if (p.dataInicial && !di) e.dataInicial = 'Data inválida'
  if (p.dataFinal && !df) e.dataFinal = 'Data inválida'
  // 4: hora incompleta ou fora de 00:00 a 23:59
  if (p.horaInicial && hi === null) e.horaInicial = 'Hora inválida'
  if (p.horaFinal && hf === null) e.horaFinal = 'Hora inválida'
  // 5: início antes de hoje
  if (di && !e.dataInicial && di < semHora(HOJE)) e.dataInicial = 'A data inicial não pode ser anterior a hoje'
  // 6: data final e hora final vão juntas (PAD-610)
  if (p.dataFinal && !p.horaFinal) e.horaFinal = 'Informe a hora final'
  if (p.horaFinal && !p.dataFinal) e.dataFinal = 'Informe a data final'
  // 7: término igual ou anterior ao início (só quando as 4 partes são válidas)
  if (di && hi !== null && df && hf !== null && !e.dataFinal && !e.horaFinal) {
    if (juntar(df, hf) <= juntar(di, hi)) e.dataFinal = 'O término deve ser depois do início'
  }
  return e
}

const semHora = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

// data (meia-noite) + minutos → Date
export function juntar(data, minutos) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate(), Math.floor(minutos / 60), minutos % 60)
}

// RI-614: início e fim (nulo sem término) a partir dos campos já validados
export function periodoDe(p) {
  const inicio = juntar(parseData(p.dataInicial), parseHora(p.horaInicial))
  const fim = p.dataFinal ? juntar(parseData(p.dataFinal), parseHora(p.horaFinal)) : null
  return { inicio, fim }
}

// Ordem dos campos na tela (para focar o primeiro com erro)
export const ORDEM_CAMPOS = ['dataInicial', 'horaInicial', 'dataFinal', 'horaFinal']
