import marca from '../marca.js'

// Tematização: os documentos (PDF real ou imagem do Figma) vêm da marca
const DOCUMENTOS = {
  professor: { ...marca.documentos.professor, titulo: 'Plano de aula' },
  proposta: { ...marca.documentos.proposta, titulo: 'Proposta de redação' },
}

// Proposta RI-409: documento centralizado, sem zoom nem paginação próprios; estático (RI-414).
// Os mesmos arquivos valem para as 6 atividades (PAD-404).
// Materiais reais RI-1306: com `material` (o item com PDF próprio da atividade), mostra esse PDF; o `key` pela URL
// reinicia o leitor na primeira página ao trocar de item. Nunca usa imagem do Figma nesse caso (RI-1312)
export default function DocumentoProposta({ item, material }) {
  const { pdf, imagem, titulo } = material ? { pdf: material.pdf.url, titulo: material.rotulo } : DOCUMENTOS[item]
  if (pdf) {
    // O leitor nativo do navegador, sem barra de ferramentas nem painel lateral; fora do Tab (RI-414)
    return (
      <iframe
        key={pdf}
        className="prop-documento prop-documento--pdf"
        src={`${pdf}#toolbar=0&navpanes=0&view=FitH`}
        title={titulo}
        tabIndex={-1}
      />
    )
  }
  return <img className="prop-documento" src={imagem} alt={titulo} width="595" height="842" draggable={false} />
}
