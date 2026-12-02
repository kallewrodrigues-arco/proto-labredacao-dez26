import { useEffect, useRef } from 'react'
import { XIcone, PdfFile, DownloadIcone } from './Icons.jsx'

const FOCAVEIS = 'button:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Ajustes Gestão anexos RI-1604 a RI-1608: drawer "Anexos" (TELA-012) sobre a TELA-006, no padrão do drawer de envio
// (444 px, fundo escurecido, X, Esc, clique fora). Uma linha-botão por PDF (`anexos`, de `anexosDaAtividade`); o pai
// baixa e mostra o toast, e o drawer continua aberto (PAD-1606). "Baixar tudo" só com 2 ou mais arquivos (PAD-1605)
export default function DrawerAnexos({ anexos, onBaixar, onBaixarTudo, onFechar }) {
  const painel = useRef(null)
  const titulo = useRef(null)

  // RI-1608: o foco vai para o título ao abrir
  useEffect(() => { titulo.current?.focus() }, [])

  // RI-1607/RI-1608: Esc fecha; Tab circula só dentro do drawer
  const aoTeclar = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onFechar(); return }
    if (e.key !== 'Tab') return
    const itens = [...painel.current.querySelectorAll(FOCAVEIS)]
    if (!itens.length) { e.preventDefault(); return }
    const primeiro = itens[0]
    const ultimo = itens[itens.length - 1]
    const noTitulo = document.activeElement === titulo.current || document.activeElement === painel.current
    if (e.shiftKey && (document.activeElement === primeiro || noTitulo)) { e.preventDefault(); ultimo.focus() }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus() }
  }

  return (
    <div className="apl-drawer-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) onFechar() }}>
      <aside
        className="apl-drawer anexos-drawer"
        data-tela="TELA-012"
        role="dialog"
        aria-modal="true"
        aria-labelledby="anexos-titulo"
        tabIndex={-1}
        ref={painel}
        onKeyDown={aoTeclar}
      >
        <header className="apl-drawer__cabecalho">
          <h2 id="anexos-titulo" tabIndex={-1} ref={titulo}>Anexos</h2>
          <button type="button" className="apl-drawer__fechar" onClick={onFechar} aria-label="Fechar"><XIcone /></button>
        </header>

        <div className="apl-drawer__conteudo">
          <ul className="anexos-lista">
            {anexos.map((a) => (
              <li key={a.id}>
                <button type="button" className="anexos-item" onClick={() => onBaixar(a)}>
                  <PdfFile size={24} />
                  <span className="anexos-item__rotulo">{a.rotulo}</span>
                  <DownloadIcone />
                </button>
              </li>
            ))}
          </ul>
        </div>

        <footer className="apl-drawer__rodape">
          <button type="button" className="apl-botao-secundario" onClick={onFechar}>Fechar</button>
          {anexos.length >= 2 && <button type="button" className="apl-botao-primario" onClick={onBaixarTudo}>Baixar tudo</button>}
        </footer>
      </aside>
    </div>
  )
}
