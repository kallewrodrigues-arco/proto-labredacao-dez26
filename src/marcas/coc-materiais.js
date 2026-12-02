// Materiais reais RI-1301/PAD-1301/PAD-1310: arquivos das propostas do COC, editados à mão, ligados pelo nome exato da
// atividade (= nome da pasta em src/assets/marcas/coc/propostas/). Papéis: `plano`, `apoioProfessor`, `proposta` e
// `bibliografia` (nome original do PDF) e `video` (link do Vimeo, só guardado — PAD-1302). Só coc.js importa este módulo
const PDFS = import.meta.glob('../assets/marcas/coc/propostas/*/*.pdf', { eager: true, query: '?url', import: 'default' })

const MATERIAIS = {
  'A banalização da violência no Brasil': {
    plano: 'Proposta 10 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 10 - Apoio Professor.pdf',
    proposta: 'Proposta 10 - Redação.pdf',
    bibliografia: 'Proposta 10 - Bibliografia do ESTUDANTE.pdf',
    video: 'https://vimeo.com/1174516708',
  },
  'A valorização da cultura': {
    plano: 'Proposta 3 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 3 - Apoio Professor.pdf',
    proposta: 'Proposta 3 - Redação.pdf',
    bibliografia: 'Proposta 3 - Bibliografia Estudante.pdf',
    video: 'https://vimeo.com/1143453756',
  },
  'Desafios de Moradia e direito no Brasil': {
    plano: 'Proposta 11 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 11 - Apoio Professor.pdf',
    proposta: 'Proposta 11 - Redação.pdf',
    bibliografia: 'Proposta 11 - Bibliografia Estudante.pdf',
    video: 'https://vimeo.com/1189123100',
  },
  'O combate às fake news no Brasil': {
    plano: 'Proposta 13 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 13 - Apoio Professor.pdf',
    proposta: 'Proposta 13 - Redação.pdf',
    bibliografia: 'Proposta 13 - Bibliografia Estudante.pdf',
    video: 'https://vimeo.com/1189128807',
  },
  'O papel do Estado diante dos riscos ambientais urbanos': {
    plano: 'Proposta 7 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 7 - Apoio Professor.pdf',
    proposta: 'Proposta 7 - Redação.pdf',
    bibliografia: 'Proposta 7 - Bibliografia do ESTUDANTE.pdf',
    video: 'https://vimeo.com/1174516203',
  },
  'Obstáculos à mobilidade urbana nas cidades brasileiras': {
    plano: 'Proposta 12 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 12 - Apoio professor.pdf',
    proposta: 'Proposta 12 - Redação.pdf',
    bibliografia: 'Proposta 12 - Bibliografia Estudante.pdf',
    video: 'https://vimeo.com/1189128458',
  },
  'Os desafios éticos do uso da inteligência artificial': {
    plano: 'Proposta 8 - Plano de Aula.pdf',
    apoioProfessor: 'Proposta 8 - Apoio Professor.pdf',
    proposta: 'Proposta 8 - Redação.pdf',
    bibliografia: 'Proposta 8 - Bibliografia do ESTUDANTE.pdf',
    video: 'https://vimeo.com/1174516467',
  },
  'Pejotização do trabalho no Brasil': {
    plano: 'Proposta 5 - Plano de AULA.pdf',
    apoioProfessor: 'Proposta 5 - Apoio Professor.pdf',
    proposta: 'Proposta 5 - Redação.pdf',
    bibliografia: 'Proposta 5 - Bibliografia do ESTUDANTE.pdf',
    video: 'https://vimeo.com/1142563197',
  },
}

export default {
  porAtividade: MATERIAIS,
  // URL do PDF já empacotado pelo Vite; `undefined` se o arquivo não existe (RI-1312)
  urlDoArquivo: (atividade, arquivo) => PDFS[`../assets/marcas/coc/propostas/${atividade}/${arquivo}`],
}
