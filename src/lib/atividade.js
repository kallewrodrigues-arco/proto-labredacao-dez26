import { TIPO_REDACAO, semAgendamento } from './disciplina.js'
import { dadosDaCapitulo, tagsDaAtividade } from './capitulo.js'
import { materiaisDaAtividade } from '../marca.js'
import { hashAtividadeDoCaderno, cadernoIdDe } from './rotas.js'

// Proposta RI-401: só as atividades do tipo "Proposta de redação" (Laboratório de Redação) abrem a TELA-005
export function abreProposta(atividade) {
  return atividade.tipo === TIPO_REDACAO
}

// Proposta RI-401/PAD-401: a atividade é identificada na rota pelo nome (únicos dentro da seção)
export function buscarAtividade(turma, disciplina, cadernoNome, capituloNome, atividadeNome) {
  const dados = dadosDaCapitulo(turma, disciplina, cadernoNome, capituloNome)
  return dados?.atividades.find((a) => a.nome === atividadeNome) ?? null
}

// Rodada 2: a rota não carrega mais a disciplina; o caderno entra pelo id (RI-2401). A assinatura é a mesma de antes
export function hashAtividade(turmaId, _disciplinaId, cadernoNome, capituloNome, atividadeNome) {
  return hashAtividadeDoCaderno(turmaId, cadernoIdDe(cadernoNome), capituloNome, atividadeNome)
}

// Materiais reais RI-1302/RI-1303: grupos e itens só com os arquivos que existem, nesta ordem e com estes nomes. Grupo
// sem itens some. Itens de PDF levam o PDF (`{ arquivo, url }`); "Material de apoio" é o vídeo simulado (RI-1307)
function itensDosMateriais(m) {
  const pdf = (id, rotulo) => (m[id] ? [{ id, rotulo, tipo: 'pdf', pdf: m[id] }] : [])
  const professor = [...pdf('plano', 'Plano de aula'), ...pdf('apoioProfessor', 'Texto de apoio ao professor')]
  const estudante = [...pdf('proposta', 'Proposta de redação'), ...pdf('bibliografia', 'Bibliografia do estudante')]
  if (m.video) estudante.push({ id: 'apoio', rotulo: 'Material de apoio', tipo: 'video', video: m.video })
  return [
    { id: 'professor', rotulo: 'Materiais do professor', filhos: professor },
    { id: 'estudante', rotulo: 'Materiais do estudante', filhos: estudante },
  ].filter((g) => g.filhos.length > 0)
}

// Proposta RI-405/PAD-403: itens da sidebar seguem as tags do card (Seção RI-310)
// RI-1301: atividade com material real usa os materiais (RI-1302); sem, segue a regra de antes
export function itensDaSidebar(atividade) {
  const materiais = materiaisDaAtividade(atividade.nome)
  if (materiais) return itensDosMateriais(materiais)
  const tags = tagsDaAtividade(atividade).map((t) => t.texto)
  const filhos = [{ id: 'proposta', rotulo: 'Proposta de redação' }]
  if (tags.includes('Material complementar')) filhos.push({ id: 'apoio', rotulo: 'Material de apoio' })
  const itens = []
  if (tags.includes('Plano de aula')) itens.push({ id: 'professor', rotulo: 'Materiais do professor' })
  itens.push({ id: 'estudante', rotulo: 'Materiais do estudante', filhos })
  return itens
}

// Proposta RI-406: com plano de aula abre nele (grupo recolhido); sem, abre a proposta (grupo expandido)
// Gestão RI-518: com `itemInicial === 'proposta'` (rota `/proposta`) abre na proposta, com o grupo aberto, em qualquer atividade
// Materiais reais RI-1304: abre no primeiro item do primeiro grupo, só esse grupo aberto. `grupoAberto` é o id do único
// grupo aberto ou `null` (RI-1305); sem material, o item simples "Materiais do professor" abre com o grupo recolhido
export function estadoInicialSidebar(itens, itemInicial) {
  const comProposta = itens.some((i) => i.filhos?.some((f) => f.id === 'proposta'))
  if (itemInicial === 'proposta' && comProposta) return { selecionado: 'proposta', grupoAberto: 'estudante' }
  const [primeiro] = itens
  if (!primeiro.filhos) return { selecionado: primeiro.id, grupoAberto: null }
  return { selecionado: primeiro.filhos[0].id, grupoAberto: primeiro.id }
}

// Item exibido na área central (RI-1306): o item com PDF próprio, ou `null` (documentos de antes, RI-409)
export function itemDaSidebar(itens, id) {
  for (const i of itens) {
    if (i.id === id) return i
    const filho = i.filhos?.find((f) => f.id === id)
    if (filho) return filho
  }
  return null
}

// Proposta RI-417/RI-419 (PAD-418, PAD-419, PAD-422, PAD-423): botão principal, estado dos itens do menu "Mais ações" e
// badge do "Corrigir", todos derivados do status da atividade (o mesmo da TELA-006, já com as aplicações da TELA-007)
const PRINCIPAL_POR_STATUS = {
  'Não agendada': { id: 'aplicar', rotulo: 'Agendar', icone: 'aplicar', estilo: 'primario', funcional: true }, // Rodada 2 RI-2504 (só o Lab)
  Criada: { id: 'aplicar', rotulo: 'Agendar', icone: 'aplicar', estilo: 'primario', funcional: true },
  // Ajustes gerais RI-1034: "Enviar cartões" abre o drawer da TELA-008 sobre a TELA-005
  Agendada: { id: 'enviar', rotulo: 'Enviar cartões', icone: 'enviar', estilo: 'primario', funcional: true },
  'Em andamento': { id: 'enviar', rotulo: 'Enviar cartões', icone: 'enviar', estilo: 'primario', funcional: true },
  // Correção de redação RI-914: o "Corrigir" abre a TELA-010
  'Aguardando correção': { id: 'corrigir', rotulo: 'Corrigir', icone: 'corrigir', estilo: 'primario', funcional: true },
  Finalizada: { id: 'resultados', rotulo: 'Mostrar resultados', icone: 'resultados', estilo: 'secundario', funcional: false },
}
const COM_CARTOES_ENVIADOS = ['Em andamento', 'Aguardando correção', 'Finalizada']

export function acoesDaBarra(atividade) {
  const { status, paraCorrigir = 0 } = atividade
  return {
    principal: PRINCIPAL_POR_STATUS[status] ?? PRINCIPAL_POR_STATUS.Criada,
    itens: [
      { id: 'aplicar', rotulo: 'Agendar', icone: 'aplicar', habilitado: true },
      { id: 'enviar', rotulo: 'Enviar cartões', icone: 'enviar', habilitado: !semAgendamento(status) },
      {
        id: 'corrigir',
        rotulo: 'Corrigir',
        icone: 'corrigir',
        habilitado: COM_CARTOES_ENVIADOS.includes(status),
        badge: paraCorrigir > 0 ? (paraCorrigir > 99 ? '99+' : String(paraCorrigir)) : null,
      },
      { divisor: true },
      { id: 'gerenciar', rotulo: 'Gerenciar atividade', icone: 'gerenciar', habilitado: true },
    ],
  }
}
