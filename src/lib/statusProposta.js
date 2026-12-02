// Rodada 2 RI-2309 (decisões de 01/12, doc 13 C-24 a C-26): tag de status no topo da sidebar da Proposta (TELA-005).
// - Aberta pela Gestão (rota `/proposta`): regra do hub. Junta as turmas do professor que têm a atividade e mostra o
//   status mais importante (C-24); "Aguardando correção" aparece como "Para corrigir", como no hub.
// - Aberta por uma turma (Hub de Turmas, caderno, Capítulo): status da atividade naquela turma, com o rótulo da Gestão.
import data from '../mock-data.json'
import { gerarAtividades, rotuloDoStatus, STATUS_AGUARDANDO, STATUS_CARTOES_PENDENTES, STATUS_NAO_AGENDADA } from './disciplina.js'

// C-24 (do usuário): Cartões pendentes > Aguardando correção > Em andamento > Finalizada > Agendada > Não agendada > Criada
const PRIORIDADE = [STATUS_CARTOES_PENDENTES, STATUS_AGUARDANDO, 'Em andamento', 'Finalizada', 'Agendada', STATUS_NAO_AGENDADA, 'Criada']
const ROTULO_HUB = { [STATUS_AGUARDANDO]: 'Para corrigir' }

// Cores: as do hub (RI-816) e cinza para "Não agendada" (C-26)
const COR = {
  Criada: 'info', Agendada: 'info', 'Em andamento': 'info',
  [STATUS_CARTOES_PENDENTES]: 'aviso', [STATUS_AGUARDANDO]: 'aviso', 'Para corrigir': 'aviso',
  Finalizada: 'sucesso', [STATUS_NAO_AGENDADA]: 'neutro',
}

function rotuloPeloHub(atividade, turmaId, disciplina) {
  const rotulos = [rotuloDoStatus(atividade)]
  for (const t of data.turmas) {
    if (t.id === turmaId) continue
    const mesma = gerarAtividades(t, disciplina).find((a) => a.nome === atividade.nome)
    if (mesma) rotulos.push(rotuloDoStatus(mesma))
  }
  const rank = (r) => { const i = PRIORIDADE.indexOf(r); return i < 0 ? PRIORIDADE.length : i }
  const maior = rotulos.reduce((a, b) => (rank(b) < rank(a) ? b : a))
  return ROTULO_HUB[maior] ?? maior
}

export function statusDaProposta({ atividade, turmaId, disciplina, pelaGestao }) {
  const rotulo = pelaGestao ? rotuloPeloHub(atividade, turmaId, disciplina) : rotuloDoStatus(atividade)
  return { rotulo, cor: COR[rotulo] ?? 'info' }
}
