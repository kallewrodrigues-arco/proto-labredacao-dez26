import { EIXOS, HOJE, ID_REDACAO, gerarAtividadesBase, semAgendamento } from './disciplina.js'
import { aplicacaoDa } from './aplicacoes.js'
import { atividadesDaCaderno, capitulosDaCaderno, exclusivosDoDocente, tituloAgrupador } from './caderno.js'
import { materiaisDaAtividade } from '../marca.js'

// RI-301: localiza a seção. As atividades vêm de
// atividadesDaCaderno/capitulosDaCaderno (Matéria RI-207) — nenhuma regra de geração é duplicada aqui.
// RI-309: cards na ordem padrão da TELA-002 (`ordem` crescente).
// Seção novo layout RI-1405: `statusCapitulos` (nome → status escolhido) dá o status da seção; `capitulos` vai para o índice
export function dadosDaCapitulo(turma, disciplina, cadernoNome, capituloNome, statusCapitulos = {}) {
  if (disciplina.id === ID_REDACAO) return dadosDaCapituloRedacao(disciplina, cadernoNome, capituloNome, statusCapitulos)
  const atividadesCaderno = atividadesDaCaderno(turma, disciplina, cadernoNome)
  const capitulos = capitulosDaCaderno(atividadesCaderno, disciplina, statusCapitulos)
  const capitulo = capitulos.find((s) => s.nome === capituloNome)
  if (!capitulo) return null
  const estrutura = [{ titulo: tituloAgrupador(disciplina), capitulos: capitulos.map((c) => ({ nome: c.nome, status: c.status })) }]
  return { capitulo, capitulos, estrutura, grupoTitulo: null, atividades: [...capitulo.atividades].sort((a, b) => a.ordem - b.ordem) }
}

// Rodada 2 RI-2301/RI-2308/RI-2506: o caderno de Redação tem 3 unidades e 8 capítulos ("Capítulo {n} - {nome}"). Os itens do
// Cap. 5 são os do RI-2506; os dos outros 7 foram inventados a pedido do usuário (30/11) no mesmo molde (mock-data.json)
export const nomeCapituloRedacao = (c) => `Capítulo ${c.numero} - ${c.nome}`
const dataDoMock = (texto) => { if (!texto) return null; const [a, m, d] = texto.split('-').map(Number); return new Date(a, m - 1, d) }
function dadosDaCapituloRedacao(disciplina, cadernoNome, capituloNome, statusCapitulos) {
  const todos = disciplina.unidades.flatMap((u) => u.capitulos)
  const alvo = todos.find((c) => nomeCapituloRedacao(c) === capituloNome)
  if (!alvo) return null
  const fonte = alvo.numero === 5 ? disciplina.capitulo5 : alvo
  const atividades = (fonte.itens ?? []).map((item, i) => {
    const inicio = dataDoMock(item.inicio)
    return {
      id: `r${alvo.numero}-${i}`, nome: item.titulo, tipo: item.tipo, ordem: i, eixo: null, caderno: cadernoNome, capitulo: capituloNome,
      inicio, fim: dataDoMock(item.fim), status: inicio && inicio > HOJE ? 'Agendada' : 'Publicada', visivelInicial: item.visivel, prazoFinalizado: !!item.prazoFinalizado,
    }
  })
  const status = statusCapitulos[capituloNome] ?? alvo.status
  const estrutura = disciplina.unidades.map((u) => ({
    titulo: u.nome,
    capitulos: u.capitulos.map((c) => { const nome = nomeCapituloRedacao(c); return { nome, status: statusCapitulos[nome] ?? c.status } }),
  }))
  return { capitulo: { nome: capituloNome, status, atividades }, capitulos: estrutura.flatMap((u) => u.capitulos), estrutura, grupoTitulo: fonte.grupo ?? null, atividades }
}

// RI-2302/PAD-2103 + decisão do usuário (30/11): "Concluído em {dd/mm}" — ao mudar na sessão vale a data de hoje (20/10); quando o
// capítulo já começa Concluído, uma data fixa por capítulo sorteada nos 90 dias anteriores a hoje
export const formatarDiaMes = (d) => `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`
export const dataDeHoje = () => formatarDiaMes(HOJE)
export function dataConclusaoInicial(chave) {
  const dias = 1 + (hashTexto(`concluido/${chave}`) % 90)
  return formatarDiaMes(new Date(HOJE.getFullYear(), HOJE.getMonth(), HOJE.getDate() - dias))
}

// RI-2204 + decisão do usuário (30/11): exclusivos do caderno viram itens "Exclusivo do professor", sempre visíveis no alto
// do Capítulo (Redação usa os 3 do mock; as outras, os de `exclusivosDoDocente`)
export function exclusivosDoCapitulo(caderno, disciplina, turma) {
  const lista = disciplina.id === ID_REDACAO ? disciplina.exclusivos : exclusivosDoDocente(caderno, disciplina, turma)
  return lista.map((e, i) => ({ id: `excl-${i}`, nome: e.titulo, tipo: e.subtitulo }))
}

// Seção novo layout RI-1401: progressoCapitulo, desempenhoCapitulo e ultimaAtualizacao ficam sem uso na tela
// RI-306: finalizadas da seção ÷ total da seção, arredondado para inteiro
export function progressoCapitulo(atividades) {
  if (atividades.length === 0) return 0
  const finalizadas = atividades.filter((a) => a.status === 'Finalizada').length
  return Math.round((finalizadas / atividades.length) * 100)
}

// RI-307: 60 + ((7 × (k + 1)) mod 36), k = `ordem` da primeira atividade Finalizada; null (mostra "—") sem nenhuma (PAD-303)
export function desempenhoCapitulo(atividades) {
  const finalizadas = atividades.filter((a) => a.status === 'Finalizada')
  if (finalizadas.length === 0) return null
  const k = Math.min(...finalizadas.map((a) => a.ordem))
  return 60 + ((7 * (k + 1)) % 36)
}

// RI-308 (revisada): data fictícia "aleatória" mas fixa por seção — hash da chave (turma, disciplina, matéria,
// seção) escolhe de 3 a 16 dias antes de 20.10.2026; não depende da ordem das seções (PAD-304)
export function ultimaAtualizacao(chave) {
  let h = 2166136261
  for (let i = 0; i < chave.length; i++) h = Math.imul(h ^ chave.charCodeAt(i), 16777619)
  const dias = 3 + ((h >>> 0) % 14)
  const d = new Date(Date.UTC(2026, 9, 20 - dias))
  const dd = String(d.getUTCDate()).padStart(2, '0')
  const mm = String(d.getUTCMonth() + 1).padStart(2, '0')
  return `${dd}.${mm}.${d.getUTCFullYear()}`
}

// Seção novo layout RI-1401: as tags saíram do card da TELA-004; esta regra continua só para os itens da sidebar da
// TELA-005 (Proposta RI-405, `itensDaSidebar`)
// RI-310: tipo (azul), "Plano de aula" só nas de `ordem` par (cinza), "Material complementar" em todas (cinza) (PAD-305)
// Índice e eixos RI-1106: o eixo temático (Lab. de Redação) entra antes de "Plano de aula" e "Material complementar"
// Materiais reais RI-1308/PAD-1308: com material real, as cinzas vêm dos documentos — "Plano de aula", "Apoio ao professor"
// e "Material complementar" (vídeo), nessa ordem; sem material, a regra de antes
export function tagsDaAtividade(atividade) {
  const tags = [{ texto: atividade.tipo, cor: 'azul' }]
  if (atividade.eixo) tags.push({ texto: atividade.eixo, cor: 'cinza' })
  const materiais = materiaisDaAtividade(atividade.nome)
  if (materiais) {
    if (materiais.plano) tags.push({ texto: 'Plano de aula', cor: 'cinza' })
    if (materiais.apoioProfessor) tags.push({ texto: 'Apoio ao professor', cor: 'cinza' })
    if (materiais.video) tags.push({ texto: 'Material complementar', cor: 'cinza' })
    return tags
  }
  if (atividade.ordem % 2 === 0) tags.push({ texto: 'Plano de aula', cor: 'cinza' })
  tags.push({ texto: 'Material complementar', cor: 'cinza' })
  return tags
}

// Seção novo layout RI-1414: "Visível", exceto atividades "Criada", que começam "Oculto" (Seção RI-311 com os novos nomes)
export function visivelInicial(atividade) {
  return atividade.visivelInicial ?? !semAgendamento(atividade.status)
}

// Ajustes de interação RI-1910 (Figma `6473:52116`): vigência do card com as datas de aplicação da atividade na turma da
// rota — "09 de novembro → 16 de novembro" ou "A partir de 09 de novembro" (PAD-1901); sem ano. Sem início = sem vigência
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro']
const diaMes = (d) => `${String(d.getDate()).padStart(2, '0')} de ${MESES[d.getMonth()]}`
export function vigenciaDaAtividade(atividade) {
  if (!atividade.inicio) return null
  return atividade.fim ? `${diaMes(atividade.inicio)} → ${diaMes(atividade.fim)}` : `A partir de ${diaMes(atividade.inicio)}`
}

// Ajustes de interação RI-1917/PAD-1909: no Laboratório de Redação, só metade (para baixo) das atividades com data de início
// mostra a vigência. Sorteio fixo por turma sobre as datas do mock (antes de qualquer agendamento da sessão): hash FNV-1a
// (com mistura final) de `{turmaId}/{ordem}`, ficam as de menor valor. Usa a posição, então é igual em toda recarga e nas duas marcas
const sorteioPorTurma = new Map()
const hashTexto = (texto) => {
  let h = 2166136261
  for (let i = 0; i < texto.length; i++) h = Math.imul(h ^ texto.charCodeAt(i), 16777619)
  // mistura final (fmix32): textos que só diferem no último dígito não ficam com valores vizinhos
  h = Math.imul(h ^ (h >>> 16), 0x85ebca6b)
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35)
  return (h ^ (h >>> 16)) >>> 0
}
export function ordensComVigenciaNoLab(turma, disciplina) {
  if (!sorteioPorTurma.has(turma.id)) {
    const comInicio = gerarAtividadesBase(turma, disciplina).filter((a) => a.inicio)
    const sorteadas = comInicio
      .map((a) => ({ ordem: a.ordem, h: hashTexto(`${turma.id}/${a.ordem}`) }))
      .sort((x, y) => x.h - y.h || x.ordem - y.ordem)
      .slice(0, Math.floor(comInicio.length / 2))
    sorteioPorTurma.set(turma.id, new Set(sorteadas.map((s) => s.ordem)))
  }
  return sorteioPorTurma.get(turma.id)
}

// RI-1910 + RI-1917: vigência do card (o card só a mostra quando visível). Nas outras matérias, toda atividade com início;
// no Laboratório, as sorteadas e as agendadas nesta sessão pela TELA-007 (com as datas novas)
export function vigenciaDoCard(atividade, turma, disciplina) {
  if (disciplina.id === 'Laboratório de Redação'
    && !aplicacaoDa(turma.id, disciplina.id, atividade.ordem)
    && !ordensComVigenciaNoLab(turma, disciplina).has(atividade.ordem)) return null
  return vigenciaDaAtividade(atividade)
}

// RI-314/RI-1418: memória por turma, disciplina, matéria e seção
export function chaveCapitulo(turmaId, disciplinaId, cadernoNome, capituloNome) {
  return [turmaId, disciplinaId, cadernoNome, capituloNome].join('/')
}

// RI-309/RI-1418: cards por `ordem` crescente (não existe mais ordem guardada), com a visibilidade guardada sobre o padrão
export function cardsDaCapitulo(atividades, memoria) {
  return atividades.map((atividade) => ({ atividade, visivel: memoria?.visibilidade?.[atividade.id] ?? visivelInicial(atividade) }))
}

// RI-2303: filtros do Capítulo — Formato (tipos do capítulo), Agendados e Exclusivos do professor. Visível/Oculto é rótulo, não filtro
export const FILTROS_PADRAO_CAPITULO = { formato: [], agendados: false, exclusivos: false }
export const temFiltro = (f) => f.formato.length > 0 || f.agendados || f.exclusivos

// Formato e Agendados valem juntos (E); com "Exclusivos do professor" ligado, só os exclusivos ficam (eles nunca saem da tela)
export function filtrarCards(cards, filtros, isLab = false) {
  if (filtros.exclusivos) return []
  return cards.filter((c) => (filtros.formato.length === 0 || filtros.formato.includes(tagDoCard(c.atividade, isLab)))
    && (!filtros.agendados || c.atividade.status === 'Agendada'))
}

// RI-2304: no Lab, um grupo por eixo na ordem fixa (só os que têm item); nas outras, um grupo só — com o título do mock
// (Redação) ou sem título (Língua Portuguesa)
export function gruposDaCapitulo(cards, isLab, tituloGrupo = null) {
  if (!isLab) return cards.length ? [{ eixo: tituloGrupo, cards }] : []
  return EIXOS
    .map((eixo) => ({ eixo, cards: cards.filter((c) => c.atividade.eixo === eixo) }))
    .filter((g) => g.cards.length > 0)
}

// RI-1413/PAD-1410: uma tag por card — "Redação ENEM" no Lab. e o tipo da atividade nas outras
export function tagDoCard(atividade, isLab) {
  return isLab ? 'Redação ENEM' : atividade.tipo
}

// Índice e eixos RI-1101/RI-1104: eixos da seção na ordem fixa, só os que têm atividades (por `ordem`); usado pelo índice
export function eixosDaCapitulo(atividades) {
  const ordenadas = [...atividades].sort((a, b) => a.ordem - b.ordem)
  return EIXOS
    .map((eixo) => ({ eixo, atividades: ordenadas.filter((a) => a.eixo === eixo) }))
    .filter((g) => g.atividades.length > 0)
}
