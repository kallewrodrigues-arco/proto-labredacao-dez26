// Enviar cartões-resposta RI-703/RI-705: orientações do passo 1 e validação pura dos arquivos (só nome e tamanho;
// o conteúdo nunca é lido)
export const ORIENTACOES = [
  { rotulo: 'Configuração:', texto: 'Tamanho A4, saída colorida ou escala de cinza.' },
  { rotulo: 'Resolução:', texto: 'Entre 200 e 300 dpi (recomendado 300 dpi).' },
  { rotulo: 'Qualidade:', texto: 'Assegure âncoras (quadrados pretos) visíveis, sem sombras ou ondulações.' },
  { rotulo: 'QR Code:', texto: 'Não rasure o QR code ou tabelas de respostas.' },
  { rotulo: 'Teste:', texto: 'Digitalize um cartão para teste antes de digitalizar em massa.' },
  { rotulo: 'Agrupamento:', texto: 'Recomendamos o máximo de 50 cartões por arquivo.' },
  { rotulo: 'Formatos aceitos:', texto: 'pdf, jpeg, jpg, png.' },
  { rotulo: 'Tamanho máximo:', texto: '1 mb' },
]

const EXTENSOES = ['png', 'jpg', 'jpeg', 'pdf']
export const TAMANHO_MAXIMO = 1024 * 1024 // 1 MB (RI-705: exatamente 1 MB ainda é válido)

export const MSG_COMPATIVEL = 'Formato compatível'
export const MSG_FORMATO = 'Formato incompatível. A leitora aceita: PNG, JPG, JPEG e PDF'
export const MSG_TAMANHO = 'Arquivo acima do tamanho máximo de 1 MB'

// RI-705: formato vale antes de tamanho (se tem os dois problemas, a mensagem é a de formato)
export function validarArquivo(nome, tamanho) {
  const ext = nome.includes('.') ? nome.split('.').pop().toLowerCase() : ''
  if (!EXTENSOES.includes(ext)) return { valido: false, mensagem: MSG_FORMATO }
  if (tamanho > TAMANHO_MAXIMO) return { valido: false, mensagem: MSG_TAMANHO }
  return { valido: true, mensagem: MSG_COMPATIVEL }
}

// Ajustes gerais RI-1037/PAD-1012: arquivo fictício que a área de adicionar coloca na lista ("cartoes-resposta.pdf",
// "cartoes-resposta (2).pdf"...). Entra sempre como válido (PAD-1012), sem passar pela regra de tamanho
export function arquivoFicticio(n) {
  return { nome: n === 1 ? 'cartoes-resposta.pdf' : `cartoes-resposta (${n}).pdf`, valido: true, mensagem: MSG_COMPATIVEL }
}

// RI-710: "1 arquivo enviado para leitura" / "3 arquivos enviados para leitura"
export const descricaoDoEnvio = (n) => (n === 1 ? '1 arquivo enviado para leitura' : `${n} arquivos enviados para leitura`)
