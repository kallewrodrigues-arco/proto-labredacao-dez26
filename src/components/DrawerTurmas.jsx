import { useEffect, useRef, useState } from 'react'
import { Chevron, XIcone } from './Icons.jsx'
import { turmasPorSerie } from '../lib/aplicar.js'

// Checkbox nativo com estado intermediário (a propriedade `indeterminate` só existe via JS)
function Caixa({ marcado, intermediario, desabilitado, onChange, rotulo }) {
  const ref = useRef(null)
  useEffect(() => { if (ref.current) ref.current.indeterminate = !!intermediario }, [intermediario])
  return (
    <input
      ref={ref}
      type="checkbox"
      className="apl-caixa"
      checked={marcado}
      disabled={desabilitado}
      aria-label={rotulo}
      onChange={onChange}
    />
  )
}

const FOCAVEIS = 'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'

// Configurar aplicação RI-606: drawer "Selecionar turmas" — árvore série > turma, sem estudantes (PAD-604).
// "Voltar", Esc e clique no fundo descartam; "Concluir" aplica a seleção.
export default function DrawerTurmas({ turmaAtualId, selecionadas, onConcluir, onFechar }) {
  const grupos = turmasPorSerie()
  const serieAtual = grupos.find((g) => g.turmas.some((t) => t.id === turmaAtualId))?.serie
  const [rascunho, setRascunho] = useState(selecionadas)
  const [abertas, setAbertas] = useState(() => new Set([serieAtual])) // só a série da turma atual abre aberta
  const painel = useRef(null)
  const titulo = useRef(null)

  // Foco vai para o título ao abrir; Tab circula dentro do drawer e Esc fecha (RI-616)
  useEffect(() => { titulo.current?.focus() }, [])
  const aoTeclar = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onFechar(); return }
    if (e.key !== 'Tab') return
    const itens = [...painel.current.querySelectorAll(FOCAVEIS)]
    if (!itens.length) return
    const primeiro = itens[0]
    const ultimo = itens[itens.length - 1]
    if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === titulo.current)) { e.preventDefault(); ultimo.focus() }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus() }
  }

  const alternarTurma = (id) => {
    if (id === turmaAtualId) return // PAD-602: a turma atual não sai
    setRascunho((r) => (r.includes(id) ? r.filter((x) => x !== id) : [...r, id]))
  }
  const alternarSerie = (grupo) => {
    const ids = grupo.turmas.map((t) => t.id)
    const todas = ids.every((id) => rascunho.includes(id))
    setRascunho((r) => (todas
      ? r.filter((id) => !ids.includes(id) || id === turmaAtualId) // desmarca todas, menos a atual
      : [...new Set([...r, ...ids])]))
  }
  const alternarAberta = (serie) => setAbertas((a) => {
    const n = new Set(a)
    if (n.has(serie)) n.delete(serie); else n.add(serie)
    return n
  })

  return (
    <div className="apl-drawer-fundo" onMouseDown={(e) => { if (e.target === e.currentTarget) onFechar() }}>
      <aside className="apl-drawer" role="dialog" aria-modal="true" aria-labelledby="apl-drawer-titulo" ref={painel} onKeyDown={aoTeclar}>
        <header className="apl-drawer__cabecalho">
          <div>
            <h2 id="apl-drawer-titulo" tabIndex={-1} ref={titulo}>Selecionar turmas</h2>
            {/* PAD-604: texto estático — a seleção por estudantes não existe nesta rodada */}
            <p>Você também pode selecionar por estudantes.</p>
          </div>
          <button type="button" className="apl-drawer__fechar" onClick={onFechar} aria-label="Fechar"><XIcone /></button>
        </header>

        <div className="apl-drawer__conteudo">
          {grupos.map((g) => {
            const marcadas = g.turmas.filter((t) => rascunho.includes(t.id)).length
            const todas = marcadas === g.turmas.length
            const aberta = abertas.has(g.serie)
            return (
              <div key={g.serie} className="apl-arvore__serie">
                <div className="apl-arvore__linha">
                  <button type="button" className="apl-arvore__seta" onClick={() => alternarAberta(g.serie)} aria-expanded={aberta} aria-label={`${aberta ? 'Recolher' : 'Expandir'} ${g.rotulo}`}>
                    <Chevron size={20} dir={aberta ? 'down' : 'right'} />
                  </button>
                  <label className="apl-arvore__rotulo apl-arvore__rotulo--serie">
                    <Caixa marcado={todas} intermediario={marcadas > 0 && !todas} onChange={() => alternarSerie(g)} rotulo={g.rotulo} />
                    <span>{g.rotulo}</span>
                  </label>
                </div>
                {aberta && (
                  <div className="apl-arvore__turmas">
                    {g.turmas.map((t) => (
                      <div key={t.id} className="apl-arvore__linha apl-arvore__linha--turma">
                        <label className="apl-arvore__rotulo">
                          <Caixa marcado={rascunho.includes(t.id)} desabilitado={t.id === turmaAtualId} onChange={() => alternarTurma(t.id)} rotulo={t.nome} />
                          <span>{t.nome}</span>
                        </label>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        <footer className="apl-drawer__rodape">
          <button type="button" className="apl-botao-secundario" onClick={onFechar}>Voltar</button>
          <button type="button" className="apl-botao-primario" onClick={() => onConcluir(rascunho)}>Concluir</button>
        </footer>
      </aside>
    </div>
  )
}
