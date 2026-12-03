// Materiais reais RI-1301/PAD-1301/PAD-1310: arquivos das propostas do SAS, editados à mão, ligados pelo nome exato da
// atividade. No SAS cada atividade tem só a proposta de redação ("2026 - {nome}.pdf", solto em
// src/assets/marcas/sas/propostas/). Só sas.js importa este módulo
import videoApoio from '../assets/marcas/sas/material-apoio.mp4'
const PDFS = import.meta.glob('../assets/marcas/sas/propostas/*.pdf', { eager: true, query: '?url', import: 'default' })

const MATERIAIS = {
  'A garantia do saneamento básico como fator para a igualdade social no Brasil': { proposta: '2026 - A garantia do saneamento básico como fator para a igualdade social no Brasil.pdf', video: videoApoio },
  'A importância do incentivo à cultura no Brasil': { proposta: '2026 - A importância do incentivo à cultura no Brasil.pdf', video: videoApoio },
  'A obsolescência programada e os seus efeitos na sociedade brasileira': { proposta: '2026 - A obsolescência programada e os seus efeitos na sociedade brasileira.pdf', video: videoApoio },
  'A ocorrência dos casos de bullying nas escolas e os seus impactos ao desenvolvimento das crianças e dos adolescentes brasileiros': { proposta: '2026 - A ocorrência dos casos de bullying nas escolas e os seus impactos ao desenvolvimento das crianças e dos adolescentes brasileiros.pdf', video: videoApoio },
  'Alternativas para o uso adequado da Inteligência Artificial na atenção à saúde brasileira': { proposta: '2026 - Alternativas para o uso adequado da Inteligência Artificial na atenção à saúde brasileira.pdf', video: videoApoio },
  'Desafios para a superação do capacitismo na sociedade brasileira': { proposta: '2026 - Desafios para a superação do capacitismo na sociedade brasileira.pdf', video: videoApoio },
  'Desafios para o enfrentamento da cultura da auto-medicação': { proposta: '2026 - Desafios para o enfrentamento da cultura da auto-medicação.pdf', video: videoApoio },
  'Efeitos do brain rot sobre as crianças brasileiras na contemporaneidade': { proposta: '2026 - Efeitos do brain rot sobre as crianças brasileiras na contemporaneidade.pdf', video: videoApoio },
  'Estratégias para alavancar a prática esportiva no Brasil': { proposta: '2026 - Estratégias para alavancar a prática esportiva no Brasil.pdf', video: videoApoio },
  'Perspectivas acerca do fazer científico no Brasil': { proposta: '2026 - Perspectivas acerca do fazer científico no Brasil.pdf', video: videoApoio },
}

export default {
  porAtividade: MATERIAIS,
  // URL do PDF já empacotado pelo Vite; `undefined` se o arquivo não existe (RI-1312)
  urlDoArquivo: (atividade, arquivo) => PDFS[`../assets/marcas/sas/propostas/${arquivo}`],
}
