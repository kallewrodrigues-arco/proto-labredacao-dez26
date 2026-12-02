// Configurar aplicação RI-614/PAD-605: aplicações registradas pela TELA-007, só em memória (recarregar apaga).
// Único ponto que muda status e período das atividades: `gerarAtividades` aplica este registro por cima do mock.
// Chave: turma, disciplina e `ordem` da atividade (a mesma atividade existe em todas as turmas, Ajustes gerais RI-1002).
const registros = new Map()

const chave = (turmaId, disciplinaId, ordem) => `${turmaId}|${disciplinaId}|${ordem}`

// Registra uma nova aplicação (+1) da atividade na turma, com o período digitado; `fim` pode ser nulo.
export function registrarAplicacao({ turmaId, disciplinaId, ordem, inicio, fim = null, agenda = 'adicionar' }) {
  const k = chave(turmaId, disciplinaId, ordem)
  const anterior = registros.get(k)
  registros.set(k, { extras: (anterior?.extras ?? 0) + 1, inicio, fim, agenda })
}

export function aplicacaoDa(turmaId, disciplinaId, ordem) {
  return registros.get(chave(turmaId, disciplinaId, ordem)) ?? null
}

// Enviar cartões-resposta RI-708/PAD-705: envios registrados pela TELA-008, só em memória e só para a turma aberta.
// Mesma chave das aplicações; `gerarAtividades` aplica o envio por cima do mock e das aplicações (status "Aguardando correção").
const envios = new Set()

export function registrarEnvioCartoes({ turmaId, disciplinaId, ordem }) {
  envios.add(chave(turmaId, disciplinaId, ordem))
}

export function envioDe(turmaId, disciplinaId, ordem) {
  return envios.has(chave(turmaId, disciplinaId, ordem))
}

// Correção de redação RI-906/RI-913/PAD-911: envios de notas registrados pela TELA-010, só em memória e só para a
// turma aberta. Mesma chave dos dois registros acima; `gerarAtividades` aplica as notas por último (status "Finalizada").
const notasEnviadas = new Set()

export function registrarEnvioNotas({ turmaId, disciplinaId, ordem }) {
  notasEnviadas.add(chave(turmaId, disciplinaId, ordem))
}

export function notasDe(turmaId, disciplinaId, ordem) {
  return notasEnviadas.has(chave(turmaId, disciplinaId, ordem))
}
