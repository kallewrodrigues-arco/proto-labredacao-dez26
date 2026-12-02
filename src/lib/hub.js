import data from '../mock-data.json'
import { cadernosDaSerie, cadernosDaTurma } from './turmasCadernos.js'

export const norm = (s) =>
  s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

// Rodada 2, Hub de Turmas (RI-2101 a RI-2109). Só há dados do ano 2026 e do segmento Ensino Médio
export const ANO_PADRAO = data.anoLetivo
export const SEGMENTO_PADRAO = 'Ensino Médio'
export const SERIES = data.series

// RI-2101/EST-2101: abre em Cadernos; filtros Ensino Médio e todas as séries; ordenação "Menor primeiro".
// "Exibir na lista" só vale na visão Turmas (marcado por padrão, EST-2102)
export const ESTADO_PADRAO_HUB_TURMAS = {
  visao: 'cadernos', // 'cadernos' | 'turmas'
  exibir: { turno: true, est: true, mats: true },
  ordem: 'menor', // 'menor' | 'maior'
  ano: ANO_PADRAO,
  segmento: SEGMENTO_PADRAO,
  series: [], // vazio = todas
  busca: '', // o que está no campo
  buscaAplicada: '', // o que filtra a lista (3 ou mais caracteres, 400 ms depois da última tecla, RI-2109)
  buscaAberta: false,
}

export const BUSCA_MIN = 3
export const BUSCA_ATRASO_MS = 400

export const ehPadraoHubTurmas = (e) => e.buscaAplicada === '' && e.series.length === 0

// RI-2104: séries por menor/maior; turmas de A a Z
export function seriesOrdenadas(ordem) {
  return ordem === 'maior' ? [...SERIES].reverse() : [...SERIES]
}

const turmasDaSerie = (serie) => data.turmas.filter((t) => t.serie === serie).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'))

// RI-2102/RI-2103/RI-2105/RI-2109: grupos por série, já com filtro de série e busca. Cada grupo traz `cards` (visão Cadernos) ou
// `turmas` (visão Turmas); séries sem item somem
export function gruposDoHub(e) {
  if (e.ano !== ANO_PADRAO || e.segmento !== SEGMENTO_PADRAO) return []
  const q = norm(e.buscaAplicada.trim())
  return seriesOrdenadas(e.ordem)
    .filter((serie) => e.series.length === 0 || e.series.includes(serie))
    .map((serie) => {
      if (e.visao === 'cadernos') {
        const cards = cadernosDaSerie(serie).filter(({ caderno }) => !q || norm(caderno.nome).includes(q))
        return { serie, cards }
      }
      // busca por turma: nome e turno (CA-2108 usa "tarde")
      const turmas = turmasDaSerie(serie)
        .filter((t) => !q || norm(`${t.nome} ${t.turno}`).includes(q))
        .map((turma) => ({ turma, cadernos: cadernosDaTurma(turma) }))
      return { serie, turmas }
    })
    .filter((g) => (g.cards ?? g.turmas).length > 0)
}

// RI-104: professores diferentes de uma disciplina (Tela002, fora do fluxo até a fase 4)
export const professoresUnicos = (disciplina) =>
  [...new Set(disciplina.cadernos.flatMap((m) => m.professores))]

export const rotuloChip = (cfg, valor) => {
  if (!cfg.multi) return valor ?? cfg.base
  if (!valor.length) return cfg.base
  const primeiro = cfg.opcoes.find((o) => valor.includes(o))
  return valor.length > 1 ? `${primeiro} +${valor.length - 1}` : primeiro
}
