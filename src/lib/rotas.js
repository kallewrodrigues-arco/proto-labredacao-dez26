import data from '../mock-data.json'
import { cadernoDaTurma, slug } from './turmasCadernos.js'

// Rodada 2 (RI-2401, RI-2605, RI-2701): rotas por hash, sem biblioteca de rotas (PAD-117). Mapa de navegação da spec:
//   #/                                                            Home
//   #/turmas                                                      Hub de Turmas
//   #/turmas/serie/{série}                                        Visão geral da série (TELA-017)
//   #/turmas/{t}                                                  Visão geral da turma
//   #/turmas/{t}/cadernos/{c}[?aba=relatorio|professores]         Caderno
//   #/turmas/{t}/cadernos/{c}/capitulos/{cap}                     Capítulo
//   …/capitulos/{cap}/atividades/{a}[/gestao|/agendar|/corrigir|/proposta]
//   #/atividades · #/atividades/laboratorio-de-redacao · #/recursos · #/relatorios · #/reset
// `{c}` é o id do caderno dentro da turma (`slug` do nome); `{cap}` e `{a}` são os nomes codificados.
// Endereço não reconhecido, incluindo `#/turmas/{t}/disciplinas/…`, abre a Home.
export const HASH_LAB = '#/atividades/laboratorio-de-redacao'
export const HASH_RESET = '#/reset'
// Rodada 2: o botão do menu lateral avisa o App para limpar os filtros de todas as telas e abre a Home
export const EVENTO_LIMPAR_FILTROS = 'proto:limpar-filtros'
export const ABAS_CADERNO = ['relatorio', 'professores']

const enc = encodeURIComponent
export const cadernoIdDe = (cadernoNome) => slug(cadernoNome)
export const hashTurma = (t) => `#/turmas/${enc(t)}`
export const hashSerie = (s) => `#/turmas/serie/${enc(s)}`
export const hashCaderno = (t, c, aba) => `${hashTurma(t)}/cadernos/${enc(c)}${aba ? `?aba=${aba}` : ''}`
export const hashCapitulo = (t, c, cap) => `${hashCaderno(t, c)}/capitulos/${enc(cap)}`
export const hashAtividadeDoCaderno = (t, c, cap, a) => `${hashCapitulo(t, c, cap)}/atividades/${enc(a)}`

const turmaExiste = (id) => data.turmas.some((t) => t.id === id)
const SUFIXOS = { gestao: 'gestao', agendar: 'aplicar', corrigir: 'corrigir', proposta: 'atividade' }

export function parseHash(hash) {
  const [caminho, consulta = ''] = hash.split('?')
  const home = { tela: 'home' }
  if (caminho === '#/atividades') return { tela: 'atividades' }
  if (caminho === HASH_LAB) return { tela: 'listaLabAntiga' } // C-42: a Lista do Laboratório saiu; o App leva a Recursos filtrado
  if (caminho === '#/recursos') return { tela: 'recursos' }
  if (caminho === '#/relatorios') return { tela: 'relatorios' }
  if (caminho === '#/turmas') return { tela: 'hub' }
  const serie = caminho.match(/^#\/turmas\/serie\/([^/]+)$/)
  if (serie) return data.series.includes(decodeURIComponent(serie[1])) ? { tela: 'serie', serie: decodeURIComponent(serie[1]) } : home

  const m = caminho.match(/^#\/turmas\/([^/]+)(?:\/cadernos\/([^/]+)(?:\/capitulos\/([^/]+)(?:\/atividades\/([^/]+)(?:\/(gestao|proposta|agendar|corrigir))?)?)?)?$/)
  if (!m) return home
  const [, t, c, cap, a, sufixo] = m
  const turmaId = decodeURIComponent(t)
  if (!turmaExiste(turmaId)) return home
  if (!c) return { tela: 'turma', turmaId }

  const cadernoId = decodeURIComponent(c)
  const caderno = cadernoDaTurma(turmaId, cadernoId)
  if (!caderno) return home
  const base = { turmaId, cadernoId, disciplinaId: caderno.disciplinaId, cadernoNome: caderno.nome }
  if (!cap) {
    const aba = new URLSearchParams(consulta).get('aba')
    return { tela: 'caderno', ...base, aba: ABAS_CADERNO.includes(aba) ? aba : undefined }
  }
  const capituloNome = decodeURIComponent(cap)
  if (!a) return { tela: 'capitulo', ...base, capituloNome }
  const atividadeNome = decodeURIComponent(a)
  return {
    tela: sufixo ? SUFIXOS[sufixo] : 'atividade',
    itemInicial: sufixo === 'proposta' ? 'proposta' : undefined,
    ...base, capituloNome, atividadeNome,
  }
}
