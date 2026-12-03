// Tematização RI-1206: dados da marca SAS (padrão). Só marca.js importa este módulo
import logo from '../assets/marcas/sas/logo.svg'
import logoQuadrado from '../assets/marcas/sas/logo-quadrado.svg'
import atalho from '../assets/marcas/sas/atalho.svg'
import selo from '../assets/marcas/sas/caderno-selo.png'
import gestaoIlustracao from '../assets/marcas/sas/gestao-ilustracao.svg'
import envioIlustracao from '../assets/marcas/sas/envio-ilustracao.svg'
import planoDeAula from '../assets/marcas/sas/prop-plano-de-aula.png'
import proposta from '../assets/marcas/sas/prop-proposta.png'
import videoApoio from '../assets/marcas/sas/material-apoio.mp4'
import materiais from './sas-materiais.js'
import homeArte from '../assets/marcas/sas/home/arte-topo.svg'
import homeSugestao1 from '../assets/marcas/sas/home/sugestao-1.png'
import homeSugestao2 from '../assets/marcas/sas/home/sugestao-2.png'
import homeSugestao3 from '../assets/marcas/sas/home/sugestao-3.png'
import homeSugestao4 from '../assets/marcas/sas/home/sugestao-4.png'

// Proposta RI-409: PDFs reais (opcionais) em src/assets/pdf/; sem o arquivo, a TELA-005 usa a imagem do Figma
const PDFS = import.meta.glob('../assets/pdf/*.pdf', { eager: true, query: '?url', import: 'default' })

// Disciplina RI-105: coleção por turma (subtítulo do card de matéria)
function colecaoDaTurma(turma) {
  if (turma.serie !== '3ª Série') return 'Integrada'
  const letra = turma.nome.trim().slice(-1)
  return letra === 'A' || letra === 'B' ? 'Pré-vestibular' : 'Pré-universitário'
}

// Ajustes gerais RI-1002 + Índice e eixos RI-1101: as 30 atividades do Laboratório de Redação (`ordem` = índice), em
// blocos de 10 por seção ("Temas em tendência", "Banco de propostas" e "{coleção} Redação"), cada uma com um eixo
const atividadesRedacao = [
  ['A garantia do saneamento básico como fator para a igualdade social no Brasil', 'Direitos e Cidadania'],
  ['A importância do incentivo à cultura no Brasil', 'Cultura'],
  ['A obsolescência programada e os seus efeitos na sociedade brasileira', 'Meio Ambiente'],
  ['A ocorrência dos casos de bullying nas escolas e os seus impactos ao desenvolvimento das crianças e dos adolescentes brasileiros', 'Educação'],
  ['Alternativas para o uso adequado da Inteligência Artificial na atenção à saúde brasileira', 'Saúde'],
  ['Desafios para a superação do capacitismo na sociedade brasileira', 'Direitos e Cidadania'],
  ['Desafios para o enfrentamento da cultura da auto-medicação', 'Saúde'],
  ['Efeitos do brain rot sobre as crianças brasileiras na contemporaneidade', 'Tecnologia'],
  ['Estratégias para alavancar a prática esportiva no Brasil', 'Saúde'],
  ['Perspectivas acerca do fazer científico no Brasil', 'Tecnologia'],
  ['Perspectivas acerca do envelhecimento na sociedade brasileira', 'Saúde'],
  ['Desafios para a valorização da herança africana no Brasil', 'Cultura'],
  ['Desafios para o enfrentamento da invisibilidade do trabalho de cuidado realizado pela mulher no Brasil', 'Trabalho'],
  ['Desafios para a valorização de comunidades e povos tradicionais no Brasil', 'Direitos e Cidadania'],
  ['Invisibilidade e registro civil: garantia de acesso à cidadania no Brasil', 'Direitos e Cidadania'],
  ['O estigma associado às doenças mentais na sociedade brasileira', 'Saúde'],
  ['O desafio de reduzir as desigualdades entre as regiões do Brasil', 'Direitos e Cidadania'],
  ['Democratização do acesso ao cinema no Brasil', 'Cultura'],
  ['Manipulação do comportamento do usuário pelo controle de dados na internet', 'Tecnologia'],
  ['Desafios para a formação educacional de surdos no Brasil', 'Educação'],
  ['Caminhos para combater a intolerância religiosa no Brasil', 'Direitos e Cidadania'],
  ['Caminhos para combater o racismo no Brasil', 'Direitos e Cidadania'],
  ['A persistência da violência contra a mulher na sociedade brasileira', 'Direitos e Cidadania'],
  ['Publicidade infantil em questão no Brasil', 'Educação'],
  ['Efeitos da implantação da Lei Seca no Brasil', 'Saúde'],
  ['O movimento imigratório para o Brasil no século XXI', 'Direitos e Cidadania'],
  ['Viver em rede no século XXI: os limites entre o público e o privado', 'Tecnologia'],
  ['O trabalho na construção da dignidade humana', 'Trabalho'],
  ['O indivíduo frente à ética nacional', 'Educação'],
  ['O desafio de se conviver com a diferença', 'Cultura'],
].map(([nome, eixo]) => ({ nome, eixo }))

export default {
  id: 'sas',
  nome: 'SAS',
  // RI-1204: logo do menu (32 px de altura), quadrado (tipo "Avaliação SAS Educação"), atalho e selo do caderno
  logos: { menu: logo, larguraMenu: 73.66, quadrado: logoQuadrado, atalho, selo },
  ilustracoes: { gestao: gestaoIlustracao, envio: envioIlustracao },
  // TELA-005: documentos (PDF ou imagem do Figma) e quadro do vídeo
  documentos: {
    professor: { pdf: PDFS['../assets/pdf/plano-de-aula.pdf'], imagem: planoDeAula },
    proposta: { pdf: PDFS['../assets/pdf/proposta-de-redacao.pdf'], imagem: proposta },
  },
  // Rodada 2 (C-58): "Material de apoio" toca a gravação enviada pelo usuário (2026-12-03), como arquivo local
  videoApoio,
  // Materiais reais RI-1301: PDFs das propostas que já têm arquivo
  materiais,
  colecaoDaTurma,
  nomeCapituloRedacao: (turma) => `${colecaoDaTurma(turma)} Redação`,
  atividadesRedacao,
  // Home RI-1809/RI-1813: arte do topo (raios azuis, I6497:257038;2851:11480; `esquerda` = posição na coluna de 944 px)
  // e os 4 cards de "Sugestões para você", exportados do Figma (Home SAS 6497:257026)
  home: {
    arteTopo: { src: homeArte, largura: 222, esquerda: 673 },
    sugestoes: [
      { imagem: homeSugestao1, titulo: 'Escolas que Inspiram', descricao: 'Reconhecendo iniciativas de impacto.' },
      { imagem: homeSugestao2, titulo: 'Banco de questões', descricao: 'Criar provas ficou ainda mais fácil e inteligente.' },
      { imagem: homeSugestao3, titulo: 'O Enem está chegando', descricao: 'O SAS conecta conteúdo, avaliações e tecnologia.' },
      { imagem: homeSugestao4, titulo: 'Simulado SAS Fuvest', descricao: 'Inovando na preparação para o vestibular.' },
    ],
  },
}
