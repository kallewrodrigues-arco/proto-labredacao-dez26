// Materiais reais RI-1301/PAD-1301/PAD-1310: arquivos das propostas do SAS, editados à mão, ligados pelo nome exato da
// atividade. No SAS cada atividade tem só a proposta de redação ("2026 - {nome}.pdf", solto em
// src/assets/marcas/sas/propostas/). Só sas.js importa este módulo
const PDFS = import.meta.glob('../assets/marcas/sas/propostas/*.pdf', { eager: true, query: '?url', import: 'default' })

const MATERIAIS = {
  'A garantia do saneamento básico como fator para a igualdade social no Brasil': { proposta: '2026 - A garantia do saneamento básico como fator para a igualdade social no Brasil.pdf' },
  'A importância do incentivo à cultura no Brasil': { proposta: '2026 - A importância do incentivo à cultura no Brasil.pdf' },
  'A obsolescência programada e os seus efeitos na sociedade brasileira': { proposta: '2026 - A obsolescência programada e os seus efeitos na sociedade brasileira.pdf' },
  'A ocorrência dos casos de bullying nas escolas e os seus impactos ao desenvolvimento das crianças e dos adolescentes brasileiros': { proposta: '2026 - A ocorrência dos casos de bullying nas escolas e os seus impactos ao desenvolvimento das crianças e dos adolescentes brasileiros.pdf' },
  'Alternativas para o uso adequado da Inteligência Artificial na atenção à saúde brasileira': { proposta: '2026 - Alternativas para o uso adequado da Inteligência Artificial na atenção à saúde brasileira.pdf' },
  'Desafios para a superação do capacitismo na sociedade brasileira': { proposta: '2026 - Desafios para a superação do capacitismo na sociedade brasileira.pdf' },
  'Desafios para o enfrentamento da cultura da auto-medicação': { proposta: '2026 - Desafios para o enfrentamento da cultura da auto-medicação.pdf' },
  'Efeitos do brain rot sobre as crianças brasileiras na contemporaneidade': { proposta: '2026 - Efeitos do brain rot sobre as crianças brasileiras na contemporaneidade.pdf' },
  'Estratégias para alavancar a prática esportiva no Brasil': { proposta: '2026 - Estratégias para alavancar a prática esportiva no Brasil.pdf' },
  'Perspectivas acerca do fazer científico no Brasil': { proposta: '2026 - Perspectivas acerca do fazer científico no Brasil.pdf' },
}

export default {
  porAtividade: MATERIAIS,
  // URL do PDF já empacotado pelo Vite; `undefined` se o arquivo não existe (RI-1312)
  urlDoArquivo: (atividade, arquivo) => PDFS[`../assets/marcas/sas/propostas/${arquivo}`],
}
