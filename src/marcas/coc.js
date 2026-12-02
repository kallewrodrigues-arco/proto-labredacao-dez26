// Tematização RI-1206: dados da marca COC (link com ?m=coc). Só marca.js importa este módulo
import logo from '../assets/marcas/coc/logo.svg'
import logoQuadrado from '../assets/marcas/coc/logo-quadrado.svg'
import atalho from '../assets/marcas/coc/atalho.svg'
import gestaoIlustracao from '../assets/marcas/coc/gestao-ilustracao.svg'
import envioIlustracao from '../assets/marcas/coc/envio-ilustracao.svg'
import planoDeAula from '../assets/marcas/coc/prop-plano-de-aula.png'
import proposta from '../assets/marcas/coc/prop-proposta.png'
import videoPalco from '../assets/marcas/coc/prop-video-palco.png'
import sas from './sas.js'
import materiais from './coc-materiais.js'
import homeArte from '../assets/marcas/coc/home/arte-topo.svg'
import homeSugestao1 from '../assets/marcas/coc/home/sugestao-1.png'
import homeSugestao2 from '../assets/marcas/coc/home/sugestao-2.png'
import homeSugestao3 from '../assets/marcas/coc/home/sugestao-3.png'
import homeSugestao4 from '../assets/marcas/coc/home/sugestao-4.png'

// TELA-005: PDFs reais do COC (opcionais) em src/assets/marcas/coc/pdf/; sem o arquivo, usa a imagem do Figma COC
const PDFS = import.meta.glob('../assets/marcas/coc/pdf/*.pdf', { eager: true, query: '?url', import: 'default' })

// RI-1207/PAD-1207: 1ª e 2ª série = Infinito; 3ª série (A a D) = Terceirão
function colecaoDaTurma(turma) {
  return turma.serie === '3ª Série' ? 'Terceirão' : 'Infinito'
}

// RI-1208/PAD-1205/PAD-1206: as 10 de "Temas em tendência" são do COC; as 20 seguintes (`ordem` 10 a 29) são as do SAS
const temasEmTendencia = [
  ['A banalização da violência no Brasil', 'Direitos e Cidadania'],
  ['A valorização da cultura', 'Cultura'],
  ['Desafios de Moradia e direito no Brasil', 'Direitos e Cidadania'],
  ['O combate às fake news no Brasil', 'Tecnologia'],
  ['O papel do Estado diante dos riscos ambientais urbanos', 'Meio Ambiente'],
  ['Obstáculos à mobilidade urbana nas cidades brasileiras', 'Direitos e Cidadania'], // Rodada 2 RI-2508: era Meio Ambiente; o k = 5 precisa ser Direitos e Cidadania (T2)
  ['Os desafios éticos do uso da inteligência artificial', 'Tecnologia'],
  ['Pejotização do trabalho no Brasil', 'Trabalho'],
  ['Desafios para a valorização da arte de periferia no cenário cultural brasileiro', 'Cultura'],
  ['Medidas para o enfrentamento da recorrência da insegurança alimentar no Brasil', 'Direitos e Cidadania'],
].map(([nome, eixo]) => ({ nome, eixo }))

export default {
  id: 'coc',
  nome: 'COC',
  // RI-1204: exportados do Figma COC pelo figma-console (componente "Logo", Brand=COC). O selo do caderno usa o quadrado
  logos: { menu: logo, larguraMenu: 114, quadrado: logoQuadrado, atalho, selo: logoQuadrado },
  ilustracoes: { gestao: gestaoIlustracao, envio: envioIlustracao },
  // TELA-005: plano de aula e proposta exportados do Figma COC (6375:246940 e 6375:246947)
  documentos: {
    professor: { pdf: PDFS['../assets/marcas/coc/pdf/plano-de-aula.pdf'], imagem: planoDeAula },
    proposta: { pdf: PDFS['../assets/marcas/coc/pdf/proposta-de-redacao.pdf'], imagem: proposta },
  },
  // TELA-005: quadro do vídeo do COC, enviado pelo usuário (2026-10-28)
  videoPalco,
  // Materiais reais RI-1301: PDFs e vídeo das propostas que já têm arquivo
  materiais,
  colecaoDaTurma,
  nomeCapituloRedacao: (turma) => `${colecaoDaTurma(turma)} Redação`,
  atividadesRedacao: [...temasEmTendencia, ...sas.atividadesRedacao.slice(10)],
  // Home RI-1809/RI-1813: arte do topo (formas verdes, I6497:257883;2851:11406; `esquerda` = posição na coluna de 944 px)
  // e os 4 cards de "Sugestões para você", exportados do Figma (Home COC 6497:257881). PAD-1804: "videoaulas."
  home: {
    arteTopo: { src: homeArte, largura: 154, esquerda: 799 },
    sugestoes: [
      { imagem: homeSugestao1, titulo: 'Além do Ranking', descricao: 'Retome conteúdos com a turma usando videoaulas.' },
      { imagem: homeSugestao2, titulo: 'Observatório Enem', descricao: 'Solução estratégica com dados oficiais do Inep.' },
      { imagem: homeSugestao3, titulo: 'DNA Aprovador', descricao: 'O COC conecta conteúdo, avaliações e tecnologia.' },
      { imagem: homeSugestao4, titulo: 'Terceirão® é só no COC', descricao: 'Inovando na preparação para o vestibular.' },
    ],
  },
}
