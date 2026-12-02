import { PAPEIS_PDF } from '../marca.js'

// Materiais reais PAD-1309: nome de pasta/arquivo sem os caracteres que o sistema de arquivos não aceita
const nomeSeguro = (nome) => nome.replace(/[\\/:*?"<>|]/g, '').trim()

function salvar(href, nome) {
  const a = document.createElement('a')
  a.href = href
  a.download = nome
  document.body.appendChild(a)
  a.click()
  a.remove()
}

// Ajustes Gestão anexos RI-1606: um PDF do drawer "Anexos", com o nome original (o mesmo que a TELA-005 baixa)
export function baixarPdf(pdf) {
  salvar(pdf.url, pdf.arquivo)
}

// Materiais reais RI-1310: um PDF só → o próprio PDF com o nome original; vários → "{atividade}.zip" com uma pasta de
// mesmo nome e os PDFs com os nomes originais (sem vídeo nem link). O zip é montado no navegador com o fflate,
// carregado só aqui (PAD-1304). Devolve a descrição do toast
export function baixarMateriais(nomeAtividade, materiais) {
  const pdfs = PAPEIS_PDF.map((p) => materiais[p]).filter(Boolean)
  if (pdfs.length === 1) {
    salvar(pdfs[0].url, pdfs[0].arquivo)
    return 'Proposta de redação'
  }
  const pasta = nomeSeguro(nomeAtividade)
  ;(async () => {
    const [{ zipSync }, conteudos] = await Promise.all([
      import('fflate'),
      Promise.all(pdfs.map((p) => fetch(p.url).then((r) => r.arrayBuffer()))),
    ])
    // PDFs entram sem recompressão (nível 0), como vieram (PAD-1305)
    const arquivos = Object.fromEntries(pdfs.map((p, i) => [`${pasta}/${p.arquivo}`, new Uint8Array(conteudos[i])]))
    const url = URL.createObjectURL(new Blob([zipSync(arquivos, { level: 0 })], { type: 'application/zip' }))
    salvar(url, `${pasta}.zip`)
    window.setTimeout(() => URL.revokeObjectURL(url), 10000)
  })().catch((erro) => console.error('[materiais] falha ao montar o zip', erro))
  return 'Materiais da proposta'
}
