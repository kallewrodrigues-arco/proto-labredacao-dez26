import { formatarDataCurta, semAgendamento } from './disciplina.js'
import { tagsDaAtividade } from './capitulo.js'
import { materiaisDaAtividade, PAPEIS_PDF } from '../marca.js'

// Gestão RI-504: cores do status — "Criada" e "Em andamento" em azul (como a tabela da TELA-002), "Agendada" e
// "Finalizada" em verde, "Aguardando correção" em laranja (cor de aviso do projeto)
const COR_STATUS = {
  Criada: 'info',
  'Não agendada': 'info', // Rodada 2 RI-2504 (só o Lab)
  'Em andamento': 'info',
  Agendada: 'sucesso',
  Finalizada: 'sucesso',
  'Aguardando correção': 'aviso',
  'Cartões pendentes': 'aviso', // Ajustes Gestão cartões RI-1708
}

export const corDoStatus = (status) => COR_STATUS[status] ?? 'info'

// Gestão RI-505: variante do Resumo por status. "Agendada", "Em andamento" e "Finalizada" usam a mesma (PAD-503)
export function varianteDoResumo(status) {
  if (semAgendamento(status)) return 'criada'
  if (status === 'Aguardando correção') return 'correcao'
  return 'andamento'
}

const pl = (n, singular, plural) => (n === 1 ? `1 ${singular}` : `${n} ${plural}`)

// Configurar aplicação RI-615: "{dd/mm} {hh}h" (ex.: "25/10 14h"); minutos só se diferentes de 00 ("14h30")
export function dataHora(d) {
  const hh = String(d.getHours()).padStart(2, '0')
  const mm = d.getMinutes()
  return `${formatarDataCurta(d)} ${hh}h${mm ? String(mm).padStart(2, '0') : ''}`
}

// Calendário da Gestão: horas reais das aplicações registradas pela TELA-007; as do mock seguem 08h e 18h (PAD-506);
// sem término, "a partir de {dd/mm} {hh}h" (RI-614)
export function calendarioDe(atividade) {
  if (!atividade.inicio) return null
  if (!atividade.comHora) return `${formatarDataCurta(atividade.inicio)} 08h até ${formatarDataCurta(atividade.fim)} 18h`
  if (!atividade.fim) return `a partir de ${dataHora(atividade.inicio)}`
  return `${dataHora(atividade.inicio)} até ${dataHora(atividade.fim)}`
}

// Gestão RI-509: data inicial da aplicação no card "Aplicações" — com hora real quando veio da TELA-007, 08h nas do mock
// (PAD-506); "Sem data" só se a atividade não tem período
function dataInicialDe(atividade) {
  if (!atividade.inicio) return 'Sem data'
  return atividade.comHora ? dataHora(atividade.inicio) : `${formatarDataCurta(atividade.inicio)} 08h`
}

// Ajustes Gestão anexos RI-1605 (Gestão RI-513, Materiais reais RI-1309): os PDFs da atividade, na ordem do menu da
// Proposta. Com material real, os PDFs reais (`arquivo` e `url`; o vídeo não entra); sem, "Plano de aula" (só nas que
// têm a tag) e "Proposta de redação", sem arquivo (o download é só simulado, PAD-1607). Lista única do card e do drawer
const ROTULOS_PDF = {
  plano: 'Plano de aula',
  apoioProfessor: 'Texto de apoio ao professor',
  proposta: 'Proposta de redação',
  bibliografia: 'Bibliografia do estudante',
}
export function anexosDaAtividade(atividade) {
  const materiais = materiaisDaAtividade(atividade.nome)
  if (materiais) {
    return PAPEIS_PDF.filter((p) => materiais[p]).map((p) => ({ id: p, rotulo: ROTULOS_PDF[p], ...materiais[p] }))
  }
  const comPlano = tagsDaAtividade(atividade).some((t) => t.texto === 'Plano de aula')
  return [
    ...(comPlano ? [{ id: 'plano', rotulo: ROTULOS_PDF.plano }] : []),
    { id: 'proposta', rotulo: ROTULOS_PDF.proposta },
  ]
}

// Ajustes Gestão cartões RI-1705: números do card "Redações", pela regra de cartões da Gestão RI-513 (lidos: "Agendada" 0;
// "Em andamento" e "Cartões pendentes" estudantes − pendentes; "Aguardando correção" e "Finalizada" estudantes)
export function cartoesDaAtividade(atividade, turma) {
  const total = turma.estudantes
  let lidos = total
  if (atividade.status === 'Agendada') lidos = 0
  else if (atividade.status === 'Em andamento') lidos = total - atividade.cartoesPendentes
  return {
    total,
    totalTexto: `Total de ${pl(total, 'cartão', 'cartões')}`,
    lidosTexto: `${pl(lidos, 'cartão', 'cartões')} com leitura finalizada`,
    faltaEnviar: total - lidos,
    revisar: 0,
    finalizada: lidos,
    comErro: 0,
  }
}

// Gestão RI-513: valores derivados — nenhum escrito à mão por atividade (PAD-506: horários fixos 08h e 18h)
export function resumoDaAtividade(atividade, turma) {
  const estudantes = turma.estudantes
  const aplicacoes = atividade.aplicacoes // base do mock (Criada 0, demais 1) + as registradas pela TELA-007 (RI-614)
  let cartoes = estudantes
  if (atividade.status === 'Agendada') cartoes = 0
  else if (atividade.status === 'Em andamento') cartoes = estudantes - atividade.cartoesPendentes
  // Ajustes Gestão anexos RI-1603/RI-1605: o N do card é o tamanho da mesma lista que o drawer mostra
  const anexos = anexosDaAtividade(atividade).length
  return {
    aplicacoes: pl(aplicacoes, 'agendamento', 'agendamentos'),
    estudantes: `${estudantes} estudantes`,
    cartoes,
    calendario: calendarioDe(atividade),
    dataInicial: dataInicialDe(atividade),
    anexos: pl(anexos, 'anexo', 'anexos'),
    respostas: `${estudantes} respostas`,
    paraCorrigir: `${atividade.paraCorrigir} para corrigir`,
  }
}
