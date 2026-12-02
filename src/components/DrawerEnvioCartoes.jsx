import { useEffect, useRef, useState } from 'react'
import { XIcone, ArrowLeft, Ico } from './Icons.jsx'
import ItemArquivo from './ItemArquivo.jsx'
import marca from '../marca.js'
import upload from '../assets/icons/upload.svg'
import { ORIENTACOES, validarArquivo, arquivoFicticio } from '../lib/envioCartoes.js'

const FOCAVEIS = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
const DURACAO_ENVIO = 2000 // PAD-706

// Enviar cartões RI-702 a RI-712: drawer "Enviar cartões-resposta" (TELA-008), aberto pelo useEnvioCartoes sobre a
// TELA-002, 004, 005 ou 006. Passo 1 (instruções) e passo 2 (seleção e validação); nada é lido nem enviado de verdade.
export default function DrawerEnvioCartoes({ onFechar, onEnviado }) {
  const [passo, setPasso] = useState(1)
  const [arquivos, setArquivos] = useState([]) // RI-704: só em memória do drawer
  const [arrastando, setArrastando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const painel = useRef(null)
  const titulo = useRef(null)
  const proximoId = useRef(0)
  const ficticios = useRef(0) // Ajustes gerais RI-1037: quantos arquivos fictícios já entraram (para o sufixo)
  const temporizador = useRef(null)

  const validos = arquivos.filter((a) => a.valido)

  // RI-711: o foco vai para o título ao abrir
  useEffect(() => { titulo.current?.focus() }, [])
  useEffect(() => () => window.clearTimeout(temporizador.current), [])

  const fechar = () => { if (!enviando) onFechar() } // RI-709: nada fecha durante o envio (RI-707)

  // RI-711: Tab circula só dentro do drawer; Esc fecha
  const aoTeclar = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); fechar(); return }
    if (e.key !== 'Tab') return
    const itens = [...painel.current.querySelectorAll(FOCAVEIS)]
    if (!itens.length) { e.preventDefault(); return }
    const primeiro = itens[0]
    const ultimo = itens[itens.length - 1]
    const noTitulo = document.activeElement === titulo.current || document.activeElement === painel.current
    if (e.shiftKey && (document.activeElement === primeiro || noTitulo)) { e.preventDefault(); ultimo.focus() }
    else if (!e.shiftKey && (document.activeElement === ultimo || (noTitulo && enviando))) { e.preventDefault(); primeiro.focus() }
  }

  // RI-705: valida ao entrar, na ordem de chegada; o mesmo arquivo pode entrar de novo (PAD-703)
  const adicionar = (lista) => {
    const novos = [...lista].map((f) => ({ id: proximoId.current++, nome: f.name, ...validarArquivo(f.name, f.size) }))
    if (novos.length) setArquivos((a) => [...a, ...novos])
  }

  // Ajustes gerais RI-1037/PAD-1012: clicar na área não abre o seletor do sistema; entra um arquivo fictício válido
  const adicionarFicticio = () => {
    if (enviando) return
    ficticios.current += 1
    setArquivos((a) => [...a, { id: proximoId.current++, ...arquivoFicticio(ficticios.current) }])
  }
  const aoSoltar = (e) => { e.preventDefault(); setArrastando(false); if (!enviando) adicionar(e.dataTransfer.files) }

  // RI-707: spinner e tudo travado por 2 s; depois o pai fecha, registra e avisa
  const enviar = () => {
    if (enviando || validos.length === 0) return
    setEnviando(true)
    painel.current?.focus()
    temporizador.current = window.setTimeout(() => onEnviado(validos.length), DURACAO_ENVIO)
  }

  return (
    <div className="apl-drawer-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) fechar() }}>
      <aside
        className="apl-drawer env-drawer"
        data-tela="TELA-008"
        role="dialog"
        aria-modal="true"
        aria-labelledby="env-titulo"
        aria-busy={enviando}
        tabIndex={-1}
        ref={painel}
        onKeyDown={aoTeclar}
      >
        <header className="apl-drawer__cabecalho">
          <div>
            <h2 id="env-titulo" tabIndex={-1} ref={titulo}>Enviar cartões-resposta</h2>
            <p>{passo === 1 ? 'Instruções para envio dos arquivos (1 de 2)' : 'Seleção e validação dos arquivos (2 de 2)'}</p>
          </div>
          <button type="button" className="apl-drawer__fechar" onClick={fechar} disabled={enviando} aria-label="Fechar"><XIcone /></button>
        </header>

        <div className="apl-drawer__conteudo env-corpo">
          {passo === 1 ? (
            <>
              <img className="env-ilustracao" src={marca.ilustracoes.envio} alt="" width="210" height="163" draggable={false} />
              <ul className="env-orientacoes">
                {ORIENTACOES.map((o) => <li key={o.rotulo}><strong>{o.rotulo}</strong> {o.texto}</li>)}
              </ul>
            </>
          ) : (
            <>
              <span className="env-rotulo">Cartões resposta</span>
              <div
                className={`env-area${arrastando ? ' env-area--arrastando' : ''}`}
                role="button"
                tabIndex={enviando ? -1 : 0}
                aria-label="Adicione um arquivo ou arraste e solte"
                onClick={adicionarFicticio}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); adicionarFicticio() } }}
                onDragOver={(e) => { e.preventDefault(); if (!enviando) setArrastando(true) }}
                onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setArrastando(false) }}
                onDrop={aoSoltar}
              >
                <span className="env-area__icone"><Ico src={upload} size={20} /></span>
                <span className="env-area__texto">
                  <strong>Adicione um arquivo ou arraste e solte</strong>
                  <span>PNG, JPG, JPEG ou PDF</span>
                </span>
              </div>
              {arquivos.length > 0 && (
                <ul className="env-lista">
                  {arquivos.map((a) => (
                    <ItemArquivo key={a.id} item={a} onRemover={() => { if (!enviando) setArquivos((l) => l.filter((x) => x.id !== a.id)) }} />
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <footer className="apl-drawer__rodape">
          {passo === 1 ? (
            <>
              <button type="button" className="apl-botao-secundario" onClick={onFechar}>Voltar</button>
              <button type="button" className="apl-botao-primario" onClick={() => setPasso(2)}>Enviar cartões</button>
            </>
          ) : (
            <>
              <button type="button" className="apl-botao-secundario env-anterior" onClick={() => setPasso(1)} disabled={enviando}><ArrowLeft size={20} />Anterior</button>
              <button
                type="button"
                className={`apl-botao-primario env-enviar${enviando ? ' env-enviar--enviando' : ''}`}
                disabled={validos.length === 0 && !enviando}
                aria-disabled={enviando || undefined}
                aria-label={enviando ? 'Enviando' : undefined}
                onClick={enviar}
              >
                {enviando ? <span className="env-spinner" aria-hidden="true" /> : 'Enviar'}
              </button>
            </>
          )}
        </footer>
      </aside>
    </div>
  )
}
