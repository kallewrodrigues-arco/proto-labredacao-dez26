import { RASTRO_URL } from '../rastro.config.js'

// Rodada 2: rastro de uso. Registra onde a pessoa clica e em que ordem, sem mexer em nenhuma tela.
// - Só liga quando o endereço traz `?p=` (o participante, ex.: ?p=P03) e há um endereço de envio. Sem isso não faz nada.
// - Guarda só a descrição do elemento (ex.: botão "Agendar"), nunca o que a pessoa digita.
// - Envia em lotes pelo Apps Script (planilha do Google). Se o envio falhar, o protótipo segue normal e tenta de novo.
// - Atalhos do moderador (a pessoa não vê nada): Ctrl+Alt+1, 2 ou 3 marcam o início da tarefa; Ctrl+Alt+0 marca o fim.
// - `#/reset` abre uma sessão nova e mantém o participante.
const CHAVE = 'rastro.estado'
const LOTE_MS = 4000
const LIMITE_FILA = 500

function participante() {
  try { return new URLSearchParams(window.location.search).get('p') || '' } catch (e) { return '' }
}

const p = typeof window !== 'undefined' ? participante() : ''

function ler() {
  try { return JSON.parse(window.sessionStorage.getItem(CHAVE)) } catch (e) { return null }
}
function gravar(s) {
  try { window.sessionStorage.setItem(CHAVE, JSON.stringify(s)) } catch (e) { /* sem armazenamento: segue em memória */ }
}
function novaSessao() {
  return { sid: Math.random().toString(36).slice(2, 8), n: 0, t0: Date.now(), tarefa: '', fila: [] }
}

const recortar = (s, n) => {
  s = (s || '').replace(/\s+/g, ' ').trim()
  return s.length > n ? `${s.slice(0, n - 1)}…` : s
}

const SELETOR = 'a,button,input,select,textarea,label,[role="button"],[role="tab"],[role="menuitem"],[role="link"],h1,h2,h3,tr,li,img'

function alvoDe(el) {
  const c = el.closest ? el.closest(SELETOR) : null
  if (c) return c
  let cur = el
  for (let i = 0; cur && i < 6 && !cur.hasAttribute('data-tela') && cur.tagName !== 'BODY'; i++, cur = cur.parentElement) {
    if (window.getComputedStyle(cur).cursor === 'pointer') return cur
  }
  return el
}

function tipoDe(el) {
  const t = el.tagName.toLowerCase()
  const r = el.getAttribute('role')
  if (t === 'a' || r === 'link') return 'link'
  if (t === 'button' || r === 'button') return 'botão'
  if (r === 'tab') return 'aba'
  if (r === 'menuitem') return 'item de menu'
  if (t === 'input' || t === 'textarea' || t === 'select') return 'campo'
  if (/^h[1-3]$/.test(t)) return 'título'
  if (t === 'tr') return 'linha da tabela'
  if (t === 'li') return 'item de lista'
  if (t === 'img') return 'imagem'
  if (t === 'label') return 'rótulo'
  return 'área'
}

// Campos de texto nunca entram com conteúdo: só o rótulo ou o placeholder
function textoDe(el) {
  const t = el.tagName.toLowerCase()
  const rotulo = el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('alt')
  if (t === 'input' || t === 'textarea' || t === 'select') return recortar(rotulo || el.getAttribute('placeholder'), 48)
  return recortar(rotulo || el.innerText, 48)
}

function descrever(el) {
  if (!el || !el.closest) return ''
  const alvo = alvoDe(el)
  const txt = textoDe(alvo)
  return `${tipoDe(alvo)}${txt ? ` "${txt}"` : ''}`
}

function telaAtual() {
  const el = document.querySelector('[data-tela]')
  return el ? el.getAttribute('data-tela') : ''
}

function rotaAtual() {
  try { return decodeURIComponent(window.location.hash || '#/').replace(/^#/, '') } catch (e) { return window.location.hash }
}

const ATALHOS = { Digit1: 'T1', Digit2: 'T2', Digit3: 'T3' }
const TECLAS = { Enter: 'Enter', Escape: 'Esc', Tab: 'Tab', ' ': 'Espaço' }

function iniciar() {
  let estado = ler()
  if (!estado || estado.p !== p) { estado = novaSessao(); estado.p = p } // outro participante na mesma aba: sessão nova
  let marca = ''
  try { marca = document.documentElement.getAttribute('data-marca') || '' } catch (e) { /* sem marca */ }
  let enviando = false

  const salvar = () => gravar(estado)

  function registrar(tipo, elemento) {
    estado.n += 1
    const agora = Date.now()
    const linha = [
      estado.sid, p, estado.tarefa, estado.n, agora - estado.t0, new Date(agora).toISOString(),
      telaAtual(), rotaAtual(), tipo, elemento || '', marca,
    ]
    estado.fila.push(linha)
    if (estado.fila.length > LIMITE_FILA) estado.fila.splice(0, estado.fila.length - LIMITE_FILA)
    salvar()
    // Na navegação, a tela nova só aparece depois do render: confere de novo logo em seguida
    if (tipo === 'navegacao' || tipo === 'inicio') window.setTimeout(() => { linha[6] = telaAtual(); salvar() }, 150)
  }

  function enviar(final) {
    if (!estado.fila.length || enviando) return
    const lote = estado.fila.slice()
    const corpo = JSON.stringify({ rows: lote })
    const concluir = () => { estado.fila = estado.fila.slice(lote.length); salvar() }
    if (final && navigator.sendBeacon) {
      try { if (navigator.sendBeacon(RASTRO_URL, new Blob([corpo], { type: 'text/plain' }))) concluir() } catch (e) { /* tenta depois */ }
      return
    }
    enviando = true
    window.fetch(RASTRO_URL, { method: 'POST', mode: 'no-cors', body: corpo, keepalive: true })
      .then(concluir)
      .catch(() => { /* mantém na fila para a próxima tentativa */ })
      .then(() => { enviando = false })
  }

  registrar('inicio', '')

  document.addEventListener('click', (e) => {
    try { registrar('clique', descrever(e.target)) } catch (err) { /* o rastro nunca atrapalha a tela */ }
  }, true)

  document.addEventListener('keydown', (e) => {
    try {
      if (e.ctrlKey && e.altKey) {
        if (ATALHOS[e.code]) { estado.tarefa = ATALHOS[e.code]; registrar('tarefa_inicio', estado.tarefa); return }
        if (e.code === 'Digit0') { registrar('tarefa_fim', estado.tarefa); estado.tarefa = ''; salvar(); return }
      }
      if (TECLAS[e.key]) { const d = descrever(e.target); registrar('tecla', d ? `${TECLAS[e.key]} em ${d}` : TECLAS[e.key]) }
    } catch (err) { /* ignora */ }
  }, true)

  window.addEventListener('hashchange', () => {
    try {
      if (window.location.hash === '#/reset') {
        // sessão nova; o participante vem de `?p=` e continua o mesmo
        enviar(true)
        estado = novaSessao()
        estado.p = p
        salvar()
        return
      }
      registrar('navegacao', '')
    } catch (err) { /* ignora */ }
  })

  window.setInterval(() => enviar(false), LOTE_MS)
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') enviar(true) })
  window.addEventListener('pagehide', () => enviar(true))
}

if (p && RASTRO_URL) iniciar()
