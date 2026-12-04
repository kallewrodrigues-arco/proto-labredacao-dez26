// Rodada 2 fase 7: Hub de Recursos (TELA-016). Listas, textos e regras copiados do artefato `recursos-v2.dc.html` (perfil
// Professor); a única adição de conteúdo é o Laboratório de Redação (RI-2404, RI-2407). Textos do painel Detalhes gerados
// a pedido do usuário (mock-data.json `recursos`). Decisões de 01/12 no doc 13 (C-27 a C-32).
import data from '../mock-data.json'
import marca from '../marca.js'
import { gerarAtividades } from './disciplina.js'
import { capitulosDaCaderno } from './caderno.js'
import { eixosDaCapitulo } from './capitulo.js'
import { hashCaderno, hashAtividadeDoCaderno } from './rotas.js'
import capaCoc from '../assets/recursos/capa-cadernos-coc.svg'
import capaBiologia from '../assets/recursos/capa-biologia-2.png'
import capaPrototipo from '../assets/caderno-capa.png'
import simboloCoc from '../assets/recursos/coc-symbol.svg'
import simboloSas from '../assets/recursos/sas-icon.svg'
import subLivro from '../assets/recursos/subtipos/livro.png'
import subPdf from '../assets/recursos/subtipos/pdf.png'
import subImagem from '../assets/recursos/subtipos/imagem.png'
import subVideo from '../assets/recursos/subtipos/video.png'
import subExercicio from '../assets/recursos/subtipos/exercicio.png'
import subLink from '../assets/recursos/subtipos/link.png'
import subAudio from '../assets/recursos/subtipos/audio.png'
import subTrilha from '../assets/recursos/subtipos/trilha.png'
import subTemplate from '../assets/recursos/subtipos/template.svg'

export const LAB = 'Laboratório de Redação'
const ID_CADERNO_LAB = 'laboratorio-de-redacao'
const TURMA_REFERENCIA_LAB = 't-1b' // PAD-2111: série, coleção e índice do card do Lab da 1ª série vêm do caderno da 1ª Série B
// Um card do Lab por série do Ensino Médio; a prévia de cada série vem de uma turma dela (a 1ª B na 1ª série; nas outras, a primeira turma)
const SERIES_LAB = [...new Set(data.turmas.map((t) => t.serie))]
const turmaRefDaSerie = (serie) => data.turmas.find((t) => t.id === TURMA_REFERENCIA_LAB && t.serie === serie) || data.turmas.find((t) => t.serie === serie)

// Marca (decisão de 01/12): no COC, símbolo e capas do artefato; no SAS, símbolo SAS e a capa do protótipo
export const SIMBOLO_MARCA = marca.id === 'coc' ? simboloCoc : simboloSas
export const NOME_MARCA = marca.nome

export const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')

// Artefato `capaFor`: a capa de cada card segue a ordem em que a chave aparece (6 de cada 7 com o padrão da marca e 1 com a
// imagem de Biologia). No SAS, sempre a capa do protótipo
const capasVistas = new Map()
export function capaPara(chave) {
  if (marca.id !== 'coc') return capaPrototipo
  if (!capasVistas.has(chave)) capasVistas.set(chave, capasVistas.size)
  return capasVistas.get(chave) % 7 === 6 ? capaBiologia : capaCoc
}

// Artefato: Ferramentas (perfil Professor, sem International School)
export const FERRAMENTAS = [
  { titulo: 'Apoio inteligente', icone: 'bulb', desc: 'Prepare aulas personalizadas com apoio de IA' },
  { titulo: 'Currículo Internacional', icone: 'book-open-01', desc: 'Material do currículo internacional de 3ª série' },
  { titulo: 'Focos', icone: 'target-02', desc: 'Formação continuada para docentes da Arco' },
  { titulo: 'Great time', icone: 'book-open-01', desc: 'Inglês com materiais práticos e lúdicos' },
  { titulo: 'Projeto de Vida', icone: 'compass-01', desc: 'Solução parceira de protagonismo juvenil' },
  { titulo: 'PES Academy', icone: 'mortarboard-02', desc: 'Plataforma de desenvolvimento e formação para professores do programa PES' },
  { titulo: 'PES English - Cambridge', icone: 'language-skill', desc: 'Ensino bilíngue' },
]

// Artefato: menu "Adicionar" (só fecha o menu; "Template de caderno" leva a um fluxo fora do protótipo)
export const OPCOES_ADICIONAR = [
  { titulo: 'Conteúdos autorais' },
  { rotulo: 'Link', icone: 'link-02' }, { rotulo: 'Arquivo', icone: 'file-02' }, { rotulo: 'Vídeo', icone: 'video-01' },
  { rotulo: 'Áudio', icone: 'music-note-01' }, { divisor: true }, { rotulo: 'Importar do Google Drive', icone: 'cloud' },
  { divisor: true }, { rotulo: 'Template de caderno', icone: 'layout-01' },
]

// Artefato: opções dos filtros (Formato e Série antes de Disciplina; Coleção depois)
export const OPCOES_FILTRO = {
  Formato: ['Caderno', 'Template de caderno', '-', 'PDF', 'Vídeo', 'Áudio', 'Livro digital', 'Lista de exercícios', 'Trabalho', 'Trilha', 'Eureka', 'Link', 'Objeto Digital'],
  'Série': ['#Ensino Infantil', 'Infantil 3', 'Infantil 4', 'Infantil 5', '#Anos Iniciais', '1º ano', '2º ano', '3º ano', '4º ano', '5º ano', '#Anos Finais', '6º ano', '7º ano', '8º ano', '9º ano', '#Ensino Médio', '1ª série', '2ª série', '3ª série'],
  'Coleção': ['Coleção Asas Disciplinar 2026', 'Coleção Modular 2026', 'Coleção Pré-Universitário 2026 VA', 'Coleção Pré-Vestibular Essencial 1ºS 2026', 'Coleção Suplementar Nacional 2026 VA'],
}
export const ICONES_FORMATO = {
  Caderno: 'book-open-01', PDF: 'file-02', 'Vídeo': 'video-01', 'Áudio': 'audio-book-01', 'Livro digital': 'book-01',
  'Lista de exercícios': 'task-edit-01', Trabalho: 'briefcase-01', Trilha: 'route-01', Eureka: 'idea-01', Link: 'link-02',
  'Objeto Digital': 'cube-01', 'Template de caderno': 'layout-01',
}

// Artefato `COMPONENTES` + RI-2407: "Laboratório de Redação" (única adição), em ordem alfabética
export const DISCIPLINAS = ['Língua Espanhola', 'Língua Inglesa', 'Língua Portuguesa', 'Literatura', 'Redação', 'Prática Textual', 'Produção de texto', 'Matemática', 'Desenho Geométrico', 'Ciências', 'Biologia', 'Ciências Naturais', 'Física', 'Química', 'História', 'Geografia', 'Ensino Religioso', 'Sociologia', 'Ciências Humanas', 'Ciências Sociais', 'Filosofia', 'Artes', 'Educação Física', 'Socioemocional', 'Conhecimentos gerais', 'Diversificada', 'Atualidades', LAB]
  .sort((a, b) => a.localeCompare(b, 'pt-BR'))

// Artefato `SUB`: ícone e cores de cada subtipo de conteúdo
export const SUBTIPOS = {
  'Livro Digital': { icone: subLivro, bg: '#FDE2E2' },
  'Livro didático': { icone: subPdf, bg: '#FFF3DC' },
  'Mapa mental': { icone: subImagem, bg: '#FFF3DC' },
  'Direto ao Ponto': { icone: subVideo, bg: '#FDE1EC' },
  Videoaula: { icone: subVideo, bg: '#FDE1EC' },
  'Tarefa On-Line': { icone: subExercicio, bg: '#DEEAFE' },
  'Objeto digital': { icone: subLink, bg: '#EAE1FE' },
  'Áudio': { icone: subAudio, bg: '#FDE1EC' },
  'Trilha de Aprendizagem': { icone: subTrilha, bg: '#D8F6F9' },
  'Template de caderno': { icone: subTemplate, bg: '#DDF3E4' },
}
export const FORMATO_DO_TIPO = {
  'Livro Digital': 'Livro digital', 'Livro didático': 'PDF', 'Mapa mental': 'Imagem', 'Direto ao Ponto': 'Vídeo', Videoaula: 'Vídeo',
  'Tarefa On-Line': 'Exercício', 'Objeto digital': 'Link', 'Áudio': 'Áudio', 'Trilha de Aprendizagem': 'Trilha de aprendizagem',
  'Template de caderno': 'Template de caderno',
}
const FORMAT_MAP = {
  PDF: ['Livro didático', 'Mapa mental'], 'Vídeo': ['Direto ao Ponto', 'Videoaula'], 'Áudio': ['Áudio'], 'Livro digital': ['Livro Digital'],
  'Lista de exercícios': ['Tarefa On-Line'], Trabalho: [], Trilha: ['Trilha de Aprendizagem'], Eureka: [], Link: ['Objeto digital'],
  'Objeto Digital': ['Objeto digital'], 'Template de caderno': ['Template de caderno'],
}

// Cards do Lab (RI-2404): campos de um caderno comum, um por série; a coleção vem da marca (`colecaoDaTurma`).
// Meus cadernos traz só o da 1ª série, na 13ª posição; Acessados recentemente não traz o Lab; os três aparecem em busca e no filtro Disciplina
export const CARDS_LAB = SERIES_LAB.map((serie) => ({
  titulo: LAB, lab: true,
  meta1: `${serie.replace('Série', 'série')} • ${LAB}`,
  meta2: marca.colecaoDaTurma(turmaRefDaSerie(serie)), // coleção da marca para a turma de referência da série
}))
export const CARD_LAB = CARDS_LAB[0]

// Artefato `RECENTES` (Acessados recentemente e base dos Favoritos); o Lab entra no início (RI-2404)
const RECENTES = [
  { titulo: 'Ciências', meta1: '7º ano • Ciências', meta2: 'Coleção Asas Disciplinar 2026' },
  { titulo: 'Matemática', meta1: '3ª série • Matemática', meta2: 'Coleção Pré-Universitário 2026 VA' },
  { tipo: 'Direto ao Ponto', cad: 'Ciências', titulo: 'O que é a evolução?', meta1: '7º ano • Ciências', meta2: 'Capítulo 1 – Evolução e teorias evolucion...' },
  { tipo: 'Livro didático', cad: 'Ciências', titulo: 'Livro do aluno | Aula 1 | Evolução e teorias', meta1: '7º ano • Ciências', meta2: 'Capítulo 1 – Evolução e teorias evolucion...' },
  { tipo: 'Mapa mental', cad: 'Ciências', titulo: 'Bases genéticas da evolução', meta1: '7º ano • Ciências', meta2: 'Capítulo 1 – Evolução e teorias evolucion...' },
  { tipo: 'Tarefa On-Line', cad: 'Ciências', titulo: 'Atividades de Aprofundamento | Ciências | Aula 1', meta1: '7º ano • Ciências', meta2: 'Capítulo 1 – Evolução e teorias evolucion...' },
  { tipo: 'Trilha de Aprendizagem', cad: 'Ciências', titulo: 'Trilha: Evolução e biodiversidade', meta1: '7º ano • Ciências', meta2: 'Capítulo 1 – Evolução e teorias evolucion...' },
  { tipo: 'Objeto digital', cad: 'Ciências', titulo: 'Simulador de seleção natural', meta1: '7º ano • Ciências', meta2: 'Capítulo 2 – Fatores evolutivos' },
  { tipo: 'Template de caderno', cad: 'Ciências', titulo: 'Estrutura padrão | Ciências | Anos Finais', meta1: '7º ano • Ciências', meta2: '4 capítulos • 3 seções por capítulo' },
]
// Artefato: 24 acessados (a lista de 9 repetida); o Lab não entra (decisão de 02/12)
export const ACESSADOS = Array.from({ length: 24 }, (_, i) => RECENTES[i % RECENTES.length])
// Artefato: favoritos iniciais = RECENTES 0, 2, 4, 1 e 7
export const FAVORITOS_INICIAIS = [0, 2, 4, 1, 7].map((i) => RECENTES[i])
export const favId = (b) => `${b.tipo || 'caderno'}|${b.titulo}|${b.meta1}`

// Artefato: "Meus cadernos" do professor (28 cadernos gerados pela regra do artefato, 12 por vez) com o Lab na 13ª posição, a primeira depois de "Mostrar mais" (decisão de 02/12)
const NOMES_CAD = ['Arte 1', 'Arte 2', 'Arte 3', 'Biologia', 'ENEM Revisão Final', 'ENEM por Habilidades 1', 'ENEM por Habilidades 2', 'Español 1', 'Español 2', 'Español 3', 'Práticas de Produção Textual 1', 'Práticas de Produção Textual 2', 'Práticas de Produção Textual 3', 'Vestibulares SP', 'Vestibulares Comentados Fuvest e Unicamp', 'Ciências', 'Geografia', 'Gramática', 'História', 'Literatura', 'Língua Inglesa', 'Redação', 'Química 1', 'Química 2', 'Química 3']
const MATERIAS_PROF = ['Artes', 'Ciências', 'Conhecendo o Mundo', 'Geografia', 'História', 'Língua Inglesa', 'Língua Portuguesa', 'Matemática 1', 'Matemática 2', 'Praticando Enem']
const ANOS_MIX = ['6º ano', '7º ano', '8º ano', '9º ano', '1ª série', '2ª série', '3ª série']
const COLS = ['Coleção Asas Disciplinar 2026', 'Coleção Modular 2026', 'Coleção Pré-Universitário 2026 VA']
export const CADERNOS_POR_VEZ = 12
const CADERNOS_DO_ARTEFATO = Array.from({ length: 28 }, (_, i) => ({
  titulo: NOMES_CAD[i % NOMES_CAD.length], meta1: `${ANOS_MIX[i % ANOS_MIX.length]} • ${MATERIAS_PROF[i % MATERIAS_PROF.length]}`, meta2: COLS[i % COLS.length],
}))
export const MEUS_CADERNOS = [...CADERNOS_DO_ARTEFATO.slice(0, CADERNOS_POR_VEZ), CARD_LAB, ...CADERNOS_DO_ARTEFATO.slice(CADERNOS_POR_VEZ)]

// Artefato: base dos resultados de busca e filtro (cadernos, coleção Modular e conteúdos)
const CADERNOS = [
  { titulo: 'ENEM Revisão Final', meta1: '3ª série • Matemática', meta2: 'Coleção Pré-Universitário 2026 VA' },
  { titulo: 'Gramática', meta1: '3ª série • Língua Portuguesa', meta2: 'Coleção Pré-Universitário 2026 VA' },
  { titulo: 'História', meta1: '2ª série • História', meta2: 'Coleção Modular 2026' },
  { titulo: 'Geografia', meta1: '1ª série • Geografia', meta2: 'Coleção Modular 2026' },
  { titulo: 'Arte 1', meta1: '1ª série • Arte', meta2: 'Coleção Asas Disciplinar 2026' },
  { titulo: 'Ciências', meta1: '7º ano • Ciências', meta2: 'Coleção Asas Disciplinar 2026' },
  { titulo: 'Vestibulares SP', meta1: '2ª série • Rumo ao Vestibular', meta2: 'Coleção Pré-Vestibular Essencial 1ºS 2026' },
  { titulo: 'Práticas de Produção Textual 1', meta1: '6º ano • Língua Portuguesa', meta2: 'Coleção Suplementar Nacional 2026 VA' },
]
const MODULAR = [
  { titulo: 'Anatomia e Fisiologia humana', meta1: 'Ensino Médio • 1ª Série • Biologia', meta2: 'Coleção Modular 2026' },
  { titulo: 'Atomística e Radioatividade', meta1: 'Ensino Médio • 1ª Série • Química', meta2: 'Coleção Modular 2026' },
  { titulo: 'Bioquímica e Citologia', meta1: 'Ensino Médio • 1ª Série • Biologia', meta2: 'Coleção Modular 2026' },
  { titulo: 'Biotecnologia molecular', meta1: 'Ensino Médio • 2ª Série • Biologia', meta2: 'Coleção Modular 2026' },
  { titulo: 'Botânica', meta1: 'Ensino Médio • 2ª Série • Biologia', meta2: 'Coleção Modular 2026' },
  { titulo: 'Cinemática', meta1: 'Ensino Médio • 1ª Série • Física', meta2: 'Coleção Modular 2026' },
]
const CONTEUDOS = [
  { tipo: 'Direto ao Ponto', cad: 'ENEM Revisão Final', titulo: 'Princípio multiplicativo', meta1: '3ª série • ENEM Revisão Final', meta2: 'Capítulo 1 – Análise combinatória' },
  { tipo: 'Livro didático', cad: 'ENEM Revisão Final', titulo: 'Material de apoio | Aula 2 | Permutações', meta1: '3ª série • ENEM Revisão Final', meta2: 'Capítulo 2 – Permutações' },
  { tipo: 'Videoaula', cad: 'Gramática', titulo: 'Semântica e sentidos do texto', meta1: '3ª série • Gramática', meta2: 'Capítulo 3 – Semântica' },
  { tipo: 'Mapa mental', cad: 'História', titulo: 'Brasil República: linha do tempo', meta1: '2ª série • História', meta2: 'Capítulo 4 – Brasil República' },
  { tipo: 'Tarefa On-Line', cad: 'ENEM Revisão Final', titulo: 'Atividades Propostas | Matemática | Aula 2', meta1: '3ª série • ENEM Revisão Final', meta2: 'Capítulo 2 – Permutações' },
  { tipo: 'Áudio', cad: 'Gramática', titulo: 'Podcast: variação linguística', meta1: '3ª série • Gramática', meta2: 'Capítulo 5 – Variação linguística' },
  { tipo: 'Objeto digital', cad: 'Geografia', titulo: 'Infográfico interativo: climas do Brasil', meta1: '1ª série • Geografia', meta2: 'Capítulo 2 – Climas' },
  { tipo: 'Template de caderno', cad: 'Matemática', titulo: 'Sequência bimestral | Ensino Médio', meta1: '1ª série • Matemática', meta2: '4 bimestres • Aulas e avaliações' },
  { tipo: 'Template de caderno', cad: 'Língua Portuguesa', titulo: 'Projeto de leitura | Anos Finais', meta1: '8º ano • Língua Portuguesa', meta2: '3 etapas • Leitura, produção e revisão' },
  { tipo: 'Trilha de Aprendizagem', cad: 'Ciências', titulo: 'Trilha: Plantas e grandes grupos', meta1: '7º ano • Ciências', meta2: 'Capítulo 3 – Plantas e grandes grupos veg...' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Bimestral', meta1: 'Todas as séries • Todas as disciplinas', meta2: '4 seções • 1º ao 4º Bimestre' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Trimestral', meta1: 'Todas as séries • Todas as disciplinas', meta2: '3 seções • 1º ao 3º Trimestre' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Por ciclo', meta1: 'Todas as séries • Todas as disciplinas', meta2: '3 seções • Ciclo 1 ao Ciclo 3' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Semestral', meta1: 'Todas as séries • Todas as disciplinas', meta2: '2 seções • 1º e 2º Semestre' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Bimestral com avaliações', meta1: 'Ensino Médio • Todas as disciplinas', meta2: '4 seções • Aulas, revisão e avaliação por bimestre' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Trimestral com recuperação', meta1: 'Anos Finais • Todas as disciplinas', meta2: '4 seções • 3 trimestres e recuperação final' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Sequência didática', meta1: 'Anos Iniciais • Todas as disciplinas', meta2: '4 seções • Sondagem, desenvolvimento, sistematização e avaliação' },
  { tipo: 'Template de caderno', cad: '', titulo: 'Projeto interdisciplinar', meta1: 'Anos Finais • Projetos', meta2: '5 seções • Problema, pesquisa, produção, apresentação e reflexão' },
]
export const cadernoDoConteudo = (v) => (v && v.tipo ? (CADERNOS.find((c) => c.titulo === v.cad) || CADERNOS[0]) : null)
export const CADERNOS_REFERENCIA = CADERNOS

// Filtros (artefato `filtra`). Diferença registrada (doc 13 C-31): os resultados aplicam os filtros de verdade, para que
// Disciplina "Laboratório de Redação" mostre só o Lab (CA-2407); no artefato a lista de resultados não muda com o filtro
const colecaoDe = (b) => (!b.tipo ? b.meta2 || '' : (CADERNOS.find((c) => c.titulo === b.cad) || {}).meta2 || '')
export const selecionados = (filtroSel, grupo) => Object.keys(filtroSel).filter((k) => filtroSel[k] && k.startsWith(`${grupo}|`)).map((k) => k.split('|')[1])
export function filtrar(lista, filtroSel, discs) {
  const formatos = selecionados(filtroSel, 'Formato')
  const series = selecionados(filtroSel, 'Série')
  const colecoes = selecionados(filtroSel, 'Coleção')
  const ds = discs.map((d) => d.replace(/\s+\d+$/, ''))
  const tipos = formatos.filter((f) => f !== 'Caderno').flatMap((f) => FORMAT_MAP[f] || [])
  const soCaderno = formatos.includes('Caderno') && tipos.length === 0
  return lista.filter((b) => {
    if (formatos.length) {
      if (!b.tipo) { if (!formatos.includes('Caderno')) return false } else if (soCaderno || !tipos.includes(b.tipo)) return false
    }
    const txt = `${b.titulo} ${b.meta1} ${b.meta2} ${b.disc || ''}`.toLowerCase()
    if (series.length && !series.some((sr) => txt.includes(sr.toLowerCase()))) return false
    if (ds.length) {
      // "Laboratório de Redação" só casa com o Lab; "Redação" não casa com o Lab
      const ok = ds.some((d) => (d === LAB ? b.lab : (!b.lab && txt.includes(d.toLowerCase()))))
      if (!ok) return false
    }
    if (colecoes.length && !colecoes.includes(colecaoDe(b))) return false
    return true
  })
}
export const filtrosAtivos = (filtroSel, discs) => [...Object.keys(filtroSel).filter((k) => filtroSel[k]).map((k) => k.split('|')[1]), ...discs]

// Artefato `resultadosBusca`: cadernos e conteúdos intercalados; o Lab entra entre os cadernos
export function resultados({ termo, filtroSel, discs }) {
  const cads = [...CARDS_LAB, ...Array.from({ length: 18 }, (_, i) => CADERNOS[i % CADERNOS.length]), ...MODULAR]
  const cons = Array.from({ length: 40 }, (_, i) => CONTEUDOS[i % CONTEUDOS.length])
  const fc = filtrar(cads, filtroSel, discs)
  const fo = filtrar(cons, filtroSel, discs)
  // Com busca por texto, o Lab só aparece se o termo fizer parte do nome (o resto segue o artefato, que não filtra pelo texto)
  const cadsBusca = termo && !norm(LAB).includes(norm(termo)) ? fc.filter((c) => !c.lab) : fc
  const out = []
  for (let i = 0; i < Math.max(cadsBusca.length, fo.length); i++) { if (cadsBusca[i]) out.push(cadsBusca[i]); if (fo[i]) out.push(fo[i]) }
  return out
}

// Artefato: busca (sugestões só com 3 ou mais caracteres; com menos, as buscas recentes — RI-2408)
export const MIN_BUSCA = 3
const SUG_POOL = ['análise combinatória', 'permutações', 'princípio multiplicativo', 'caderno de matemática', 'variação linguística', 'podcast variação linguística', 'semântica e sentidos do texto', 'brasil república', 'climas do brasil', 'plantas e grandes grupos', 'trilha de aprendizagem', 'material de apoio', 'atividades propostas', 'caderno de ciências', 'caderno de história', 'infográfico interativo', 'mapa mental', 'videoaula', 'livro didático', 'polígonos', 'polinização', 'polinômios', 'políticas públicas', 'poluição']
const SEM_CARDS = ['mapa', 'infogr', 'podc']
export const BUSCAS_RECENTES = ['Análise combinatória', 'Podcast variação linguística', 'Caderno de Ciências', 'Brasil República', 'Climas do Brasil', 'Permutações']
export function sugestoesPara(q, recentes) {
  const nq = norm(q)
  const hits = []
  recentes.forEach((t) => { if (norm(t).includes(nq)) hits.push({ termo: t, recente: true }) })
  SUG_POOL.forEach((t) => {
    if (hits.length >= 6) return
    if (norm(t).includes(nq) && !hits.some((h) => norm(h.termo) === norm(t))) hits.push({ termo: t, recente: false })
  })
  if (hits.length > 0 && hits.length < 5) {
    ['', 'caderno de ', 'videoaula de ', 'exercícios de ', 'trilha de '].forEach((pre) => {
      const t = pre + q
      if (hits.length >= 5) return
      if (!hits.some((h) => norm(h.termo) === norm(t))) hits.push({ termo: t, recente: false })
    })
  }
  return hits.slice(0, 6)
}
export function cardsSugeridos(q, recentes) {
  if (q.length < MIN_BUSCA || sugestoesPara(q, recentes).length === 0) return []
  const nq = norm(q)
  if (SEM_CARDS.some((k) => nq.includes(k) || k.includes(nq))) return []
  return resultados({ termo: q, filtroSel: {}, discs: [] }).filter((b) => !b.lab).slice(0, 2)
}

// Painel Detalhes (artefato `detalhesVals`). Descrição: o texto gerado (mock-data) ou, sem ele, o exemplo do artefato
const DESCRICAO_EXEMPLO = 'Esse texto será gerado automaticamente pela inteligência de busca construída pelo time de Estante e exibirá uma descrição do conteúdo que está sendo visualizado pelo usuário, aparecendo em um bloco de texto como esse aqui. A descrição reúne os principais assuntos abordados, os objetivos de aprendizagem relacionados e as habilidades da BNCC que o material ajuda a desenvolver, além de indicar o momento mais adequado para utilizá-lo em uma matéria ou caderno. Este é um texto de exemplo usado apenas para validar o comportamento de leitura completa da descrição no protótipo.'
export const descricaoDe = (v) => (!v.tipo && data.recursos.descricoes[v.titulo]) || DESCRICAO_EXEMPLO

export function camposDetalhes(v) {
  const base = v.tipo ? cadernoDoConteudo(v) || {} : v
  const [serie = '', disc = ''] = (base.meta1 || '').split('•').map((x) => x.trim())
  return v.tipo
    ? [['Tipo de conteúdo', v.tipo], ['Subtipo', FORMATO_DO_TIPO[v.tipo] || 'Conteúdo'], ['Disciplina', disc || '—'], ['Componente curricular', base.titulo || '—'], ['Série', serie || '—']]
    : [['Tipo de conteúdo', 'Caderno da Arco'], ['Disciplina', disc || '—'], ['Componente curricular', base.titulo || '—'], ['Série', serie || '—']]
}

// Artefato `GRUPOS`/`materiasDoCaderno`: turmas do mock do artefato que têm a disciplina do caderno
const D = {
  mat1: { name: 'Matemática 1', subj: 'Matemática' }, mat2: { name: 'Matemática 2', subj: 'Matemática' }, port: { name: 'Língua Portuguesa', subj: 'Língua Portuguesa' },
  cien: { name: 'Ciências', subj: 'Ciências' }, hist: { name: 'História', subj: 'História' }, geo: { name: 'Geografia', subj: 'Geografia' }, arte: { name: 'Arte', subj: 'Arte' },
  filo: { name: 'Filosofia', subj: 'História' }, soc: { name: 'Sociologia', subj: 'História' }, rumo: { name: 'Rumo ao Vestibular', subj: 'Rumo ao Vestibular' },
}
const GRUPOS = [
  ['3ª série A', '3ª série', [D.mat1, D.mat2, D.port, D.hist, D.rumo]], ['3ª série B', '3ª série', [D.mat1, D.port, D.hist, D.rumo]],
  ['2ª série C', '2ª série', [D.mat1, D.port, D.hist, D.rumo]], ['1ª série A', '1ª série', [D.mat2, D.port, D.geo, D.arte]],
  ['9º ano C', '9º ano', [D.mat1, D.cien, D.hist, D.geo]], ['8º ano D', '8º ano', [D.mat1, D.hist, D.geo, D.arte, D.filo]],
  ['7º ano F', '7º ano', [D.mat2, D.cien, D.arte]], ['6º ano A', '6º ano', [D.mat1, D.port, D.hist, D.geo]], ['5º ano G', '5º ano', [D.mat1, D.port, D.cien, D.soc]],
  ['4º ano B', '4º ano', [D.mat1, D.port, D.arte]], ['3º ano E', '3º ano', [D.filo, D.soc, D.hist]], ['2º ano C', '2º ano', [D.mat1, D.port]], ['1º ano B', '1º ano', [D.mat1, D.port]],
].map(([name, serie, discs]) => ({ name, serie, discs }))
function materiasDoCaderno(v) {
  if (!v || v.tipo) return []
  const [serie = '', subj = ''] = (v.meta1 || '').split('•').map((x) => x.trim())
  const grupos = GRUPOS.filter((g) => g.discs.some((d) => d.subj === subj))
  const alvo = (grupos.find((g) => g.serie.toLowerCase() === serie.toLowerCase()) || grupos[0] || {}).serie
  return grupos.filter((g) => g.serie === alvo).map((g) => ({ turma: g.name, nome: g.discs.find((x) => x.subj === subj).name }))
}

// "Em uso nas matérias" (caderno) / "Disponível nas matérias" (conteúdo). Linhas estáticas (o destino do artefato,
// `disciplina-detalhe`, não existe no protótipo). No Lab, uma linha por turma do professor, que abre o caderno do Lab dela
export function linhasEmUso(v) {
  if (v.lab) {
    const serieCard = (v.meta1 || '').split('•')[0].trim().toLowerCase()
    return data.turmas.filter((t) => t.serie.replace('Série', 'série').toLowerCase() === serieCard).map((t) => ({ nome: LAB, turma: t.nome, meta: `${t.serie} • ${t.turno}`, href: hashCaderno(t.id, ID_CADERNO_LAB) }))
  }
  const base = v.tipo ? cadernoDoConteudo(v) || {} : v
  const [serie = '', disc = ''] = (base.meta1 || '').split('•').map((x) => x.trim())
  const mats = materiasDoCaderno(v.tipo ? cadernoDoConteudo(v) : v)
  const nomeBase = (mats[0] && mats[0].nome) || disc || 'Matéria'
  const serieTxt = (mats[0] && mats[0].turma) || serie || '7º Ano'
  const turmaBase = (mats[0] && mats[0].turma) || `${serieTxt} A`
  const segunda = (mats[1] && mats[1].turma) || `${serieTxt} B`
  const meta = (t) => `${String(t).split(/\s*Turma\s*/)[0].trim() || serieTxt} • ${(String(t).match(/(Manhã|Tarde|Noite|Integral)$/) || [])[1] || 'Manhã'}`
  const linhas = [{ nome: nomeBase, turma: turmaBase, meta: meta(turmaBase) }, { nome: `${nomeBase} - Aprofundamento`, turma: segunda, meta: meta(segunda) }]
  // 3ª linha: texto gerado (mock-data); sem ele (conteúdos), a linha de rascunho do artefato sai (decisão de 01/12)
  const t3 = !v.tipo && data.recursos.terceiraMateria[v.titulo]
  if (t3) linhas.push({ nome: t3.nome, turma: t3.turma, meta: `${t3.turma.replace(/\s+[A-Z]$/, '')} • ${t3.turno}` })
  return linhas
}

// Pré-visualização do caderno. Demais cadernos: o índice e a lista de exemplo do artefato. Lab: os capítulos do caderno do
// Lab da 1ª Série B como capítulos e os eixos como módulos; a lista mostra as propostas do primeiro capítulo
export const INDICE_EXEMPLO = [
  { rotulo: 'Capítulo 01 - Conjuntos', modulos: ['Módulo 01 - Conjuntos - Introdução', 'Módulo 02 - Subconjuntos', 'Módulo 03 - União e intersecção de conjuntos'] },
  { rotulo: 'Capítulo 02 - Conjuntos numéricos', modulos: ['Módulo 04 - Diferença de conjuntos', 'Módulo 05 - Número de elementos de conjuntos finitos'] },
  { rotulo: 'Resoluções', modulos: [] },
]
export const FORMATOS_PREVIA = [['Livro digital', 'book-open-01'], ['PDF', 'file-02'], ['Vídeos', 'video-01'], ['Links', 'link-02'], ['Áudios', 'audio-book-01'], ['Exercícios', 'task-edit-01']]
const LIVRO = { icone: 'book-open-01', bg: '#FDE2E2', fg: '#C02020' }
export const PREVIA_EXEMPLO = {
  livro: [{ titulo: 'Livro Didático', sub: 'Livro do Professor', ...LIVRO }, { titulo: 'Link', sub: 'Regras da aula', icone: 'link-02', bg: '#DCEBFD', fg: '#0B58CC' }],
  capituloTitulo: 'Capítulo 01 - Conjuntos',
  capitulo: [{ titulo: 'Livro Didático', sub: 'Livro do Aluno I Livro 1 - Capítulo 01 - Conjuntos', ...LIVRO }, { titulo: 'Exercícios', sub: 'Para Conferir [Exclusivo Digital] | Livro 1 | C01 | Para Conferir', icone: 'task-edit-01', bg: '#D8F6F9', fg: '#00707A' }],
  moduloTitulo: 'Módulo 01 - Princípio multiplicativo',
  modulo: [{ titulo: 'Livro Didático', sub: 'Livro do professor', ...LIVRO }, { titulo: 'Livro Didático', sub: 'Livro do professor', ...LIVRO }, { titulo: 'Livro Didático', sub: 'Livro do Aluno I Livro 1 - Módulo 01', ...LIVRO }],
}
export function previaDoLab(item) {
  const serieCard = ((item && item.meta1) || '').split('•')[0].trim().toLowerCase()
  const turmaRef = turmaRefDaSerie(SERIES_LAB.find((sr) => sr.replace('Série', 'série').toLowerCase() === serieCard) || SERIES_LAB[0])
  const disc = data.disciplinas.find((d) => d.id === LAB)
  const capitulos = capitulosDaCaderno(gerarAtividades(turmaRef, disc), disc)
  const indice = capitulos.map((c) => ({ rotulo: c.nome, modulos: eixosDaCapitulo(c.atividades).map((g) => g.eixo) }))
  const primeiro = capitulos[0]
  const [eixo1] = eixosDaCapitulo(primeiro.atividades)
  // C-60: todas as propostas do Lab da série (as do Hub de Turmas), por capítulo e eixo; cada uma abre a TELA-005
  const grupos = capitulos.map((c) => ({
    capitulo: c.nome,
    eixos: eixosDaCapitulo(c.atividades).map((g) => ({
      eixo: g.eixo,
      atividades: g.atividades.map((a) => ({ titulo: a.nome, sub: a.tipo, ...LIVRO, href: hashAtividadeDoCaderno(turmaRef.id, ID_CADERNO_LAB, c.nome, a.nome) })),
    })),
  }))
  // C-63: os dois exclusivos do docente do Lab (Orientações pedagógicas e Folha de Rascunho) abrem a lista, antes dos capítulos
  const subLivroLab = `${LAB} • ${turmaRef.serie.replace('Série', 'série')}`
  const livroLab = ['Orientações pedagógicas', 'Folha de Rascunho'].map((titulo) => ({ titulo, sub: subLivroLab, estatico: true, ...LIVRO }))
  return {
    grupos,
    indice,
    livro: livroLab,
    capituloTitulo: primeiro.nome,
    capitulo: [],
    moduloTitulo: eixo1.eixo,
    modulo: eixo1.atividades.map((a) => ({ titulo: a.nome, sub: a.tipo, ...LIVRO })),
  }
}

// "Adicionar a uma matéria" (artefato `addMateriaVals`): cadernos e matérias gerados pela regra do artefato
export const SERIES_ADD = [{ h: 'ENSINO MÉDIO' }, '1ª série', '2ª série', '3ª série', { h: 'ANOS FINAIS' }, '6º ano', '7º ano', '8º ano', '9º ano', { h: 'ANOS INICIAIS' }, '1º ano', '2º ano', '3º ano', '4º ano', '5º ano', { h: 'ENSINO INFANTIL' }, ...['Grupo 1', 'Grupo 2', 'Grupo 3', 'Grupo 4', 'Grupo 5'].map((n) => ({ n, off: true }))]
export const DISCIPLINAS_ADD = ['Biologia', 'Física', 'História', 'Interpretação Textual', 'Língua Portuguesa', 'Matemática', 'Química', LAB].sort((a, b) => a.localeCompare(b, 'pt-BR'))
export function cadernosParaAdicionar(serieSel, discSel) {
  if (!serieSel || !discSel) return []
  const AUTORES = [['Marina Prado', 'MP'], ['Rafael Lima', 'RL'], ['Camila Torres', 'CT']]
  const TURNOS = ['Manhã', 'Tarde', 'Integral']
  const TURMAS = ['3ª série A', '3ª série B', '3ª série C', '2ª série A', '2ª série B', '1ª série A']
  const SUFIXOS = ['Percurso autoral', 'Projeto integrador', 'Aprofundamento']
  const nomesMat = (d) => [d, `${d} - Reforço`, `${d} - Aprofundamento`, `Projeto ${d}`, `${d} Avançado`, `Oficina de ${d}`]
  const n = 2 + (discSel.length % 2)
  return Array.from({ length: n }, (_, k) => {
    const [autor, ini] = AUTORES[(discSel.length + k) % AUTORES.length]
    const qtd = 2 + ((discSel.length + k * 3) % 4)
    return {
      id: `cad|${serieSel}|${discSel}|${k}`, titulo: `${discSel} - ${SUFIXOS[k % SUFIXOS.length]}`, meta1: `${serieSel} • ${discSel}`, autor, ini,
      materias: Array.from({ length: qtd }, (_, j) => ({ nome: nomesMat(discSel)[(k + j) % 6], sub: `${serieSel} • ${TURNOS[(k + j) % 3]} • ${TURMAS[(k * 2 + j) % 6]}` })),
    }
  })
}
const TEMAS = ['A cor como linguagem não verbal', 'Teoria cromática', 'Composição e forma', 'Leitura de imagens', 'Movimentos artísticos', 'Estruturas e padrões', 'Representação e escala', 'Materiais e técnicas', 'Narrativas visuais', 'Síntese e revisão']
export const SECOES_ADD = (() => {
  const out = []
  for (let l = 1; l <= 4; l++) {
    const livro = `Livro ${l}`
    out.push({ rotulo: livro, nivel: 1, caminho: livro })
    for (let c = 1; c <= 10; c++) {
      const cap = `Capítulo ${c} - ${TEMAS[c - 1]}`
      out.push({ rotulo: cap, nivel: 2, caminho: `${livro} | ${cap}` })
      for (const md of ['Módulo 1 - Estudo dirigido', 'Módulo 2 - Prática e aprofundamento']) out.push({ rotulo: md, nivel: 3, caminho: `${livro} | ${cap} | ${md}` })
    }
  }
  return out
})()
