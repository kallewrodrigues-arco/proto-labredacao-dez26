import sas from './marcas/sas.js'
import coc from './marcas/coc.js'

// Tematização RI-1201: a marca vem do `?m=` do endereço (antes do `#`, então a navegação não a muda). `coc` em qualquer
// caixa = COC; qualquer outro valor ou a ausência dele = SAS. Sem seletor na tela (PAD-1203). É o único módulo de marca
// que o resto do código lê.
export function idDaMarca(search) {
  const m = new URLSearchParams(search).get('m')
  return m && m.toLowerCase() === 'coc' ? 'coc' : 'sas'
}

const base = { sas, coc }[idDaMarca(typeof window !== 'undefined' ? window.location.search : '')]

// RI-1205/PAD-1204: textos visíveis que citam a marca
const marca = {
  ...base,
  tipoAvaliacao: `Avaliação ${base.nome} Educação`,
  atalhoAvaliacoes: `Avaliações ${base.nome} Educação`,
}

// RI-1201: tokens de cor e canto por marca no styles.css (`:root[data-marca="coc"]`)
if (typeof document !== 'undefined') document.documentElement.dataset.marca = marca.id

// Materiais reais RI-1301/RI-1312: papéis de PDF na ordem fixa do menu (RI-1302/RI-1303)
export const PAPEIS_PDF = ['plano', 'apoioProfessor', 'proposta', 'bibliografia']

// RI-1301: materiais da atividade na marca ativa — `{ plano, apoioProfessor, proposta, bibliografia }` (cada um
// `{ arquivo, url }`, só os que existem) e `video` (link, só guardado). `null` se a atividade não tem entrada ou se nenhum
// PDF existe; aí valem as regras anteriores. Arquivo listado e ausente some, com aviso no console (RI-1312)
const cacheMateriais = new Map()
export function materiaisDaAtividade(nome) {
  if (cacheMateriais.has(nome)) return cacheMateriais.get(nome)
  const entrada = marca.materiais?.porAtividade[nome]
  let resultado = null
  if (entrada) {
    const pdfs = {}
    for (const papel of PAPEIS_PDF) {
      if (!entrada[papel]) continue
      const url = marca.materiais.urlDoArquivo(nome, entrada[papel])
      if (url) pdfs[papel] = { arquivo: entrada[papel], url }
      else console.warn(`[materiais] arquivo ausente (${marca.id}): "${nome}" → ${entrada[papel]}`)
    }
    if (Object.keys(pdfs).length > 0) resultado = { ...pdfs, video: entrada.video ?? null }
  }
  cacheMateriais.set(nome, resultado)
  return resultado
}

export default marca
