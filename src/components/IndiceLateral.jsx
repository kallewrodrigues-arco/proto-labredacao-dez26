import { useState } from 'react'
import { Chevron, EditarIcone } from './Icons.jsx'
import capa from '../assets/caderno-capa.png'
import marca from '../marca.js'

const IconePainel = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3.5" y="4.5" width="17" height="15" rx="2" /><line x1="9" y1="4.5" x2="9" y2="19.5" />
  </svg>
)

// Rodada 2 RI-2301 (Capitulo.dc.html): índice lateral recolhível — cartão do caderno, "Editar caderno" (estático) e a árvore
// Seção › Capítulo › grupos. No Lab: Proposta de redação › {seção} › eixos. Substitui o drawer "Ver índice".
// `estrutura` = [{ titulo, capitulos: [{ nome }] }]; `grupos` = os itens do capítulo atual (eixos ou grupo) que rolam a tela
export default function IndiceLateral({ aberto, onAlternar, caderno, turma, disciplina, estrutura, capituloAtual, grupos, onIrParaCapitulo, onIrParaGrupo }) {
  const doAtual = estrutura.find((u) => u.capitulos.some((c) => c.nome === capituloAtual))?.titulo
  const [abertas, setAbertas] = useState(() => ({ [doAtual]: true }))
  const alternarSecao = (titulo) => setAbertas((a) => ({ ...a, [titulo]: !a[titulo] }))

  if (!aberto) {
    return (
      <aside className="cap2-indice cap2-indice--recolhido" aria-label="Índice">
        <button type="button" className="cap2-indice__botao" onClick={onAlternar} aria-label="Abrir índice" title="Abrir índice" aria-expanded="false"><IconePainel /></button>
      </aside>
    )
  }

  return (
    <aside className="cap2-indice" aria-label="Índice">
      <div className="cap2-indice__topo">
        <h2>Índice</h2>
        <button type="button" className="cap2-indice__botao" onClick={onAlternar} aria-label="Recolher índice" title="Recolher índice" aria-expanded="true"><IconePainel /></button>
      </div>
      <div className="cap2-indice__cartao-wrap">
        <div className="cap2-indice__cartao">
          <span className="cap2-indice__capa" style={{ backgroundImage: `url(${capa})` }} aria-hidden="true" />
          <div className="cap2-indice__cartao-texto">
            <strong>{caderno.nome}</strong>
            <span>{[turma.serie, disciplina.nome].join(' • ')}</span>
            <span>{caderno.colecao} 2026</span>
            <span className="cap2-indice__marca"><img src={marca.logos.quadrado} alt="" width="22" height="22" />{marca.nome}</span>
          </div>
        </div>
        <span className="btn-secundario btn-secundario--estatico cap2-indice__editar" aria-hidden="true"><EditarIcone />Editar caderno</span>
        <hr className="cap2-indice__divisor" />
      </div>
      <nav className="cap2-arvore" aria-label="Índice do caderno">
        {estrutura.map((u) => {
          const aberta = !!abertas[u.titulo]
          const ativaAqui = u.titulo === doAtual
          return (
            <div key={u.titulo} className="cap2-arvore__secao">
              <button type="button" className={`cap2-arvore__linha${ativaAqui ? ' cap2-arvore__linha--ativa' : ''}`} aria-expanded={aberta} onClick={() => alternarSecao(u.titulo)}>
                <span className="cap2-arvore__ponto" aria-hidden="true" />
                <span className="cap2-arvore__texto">{u.titulo}</span>
                <Chevron size={16} dir={aberta ? 'down' : 'right'} />
              </button>
              {aberta && (
                <div className={`cap2-arvore__filhos${ativaAqui ? ' cap2-arvore__filhos--ativa' : ''}`}>
                  {u.capitulos.map((c) => {
                    const atual = c.nome === capituloAtual
                    return (
                      <div key={c.nome}>
                        <button type="button" className={`cap2-arvore__capitulo${atual ? ' cap2-arvore__capitulo--atual' : ''}`} aria-current={atual ? 'page' : undefined} onClick={() => !atual && onIrParaCapitulo(c.nome)}>
                          <span className="cap2-arvore__bolinha" aria-hidden="true" />
                          <span className="cap2-arvore__texto">{c.nome}</span>
                          {atual && grupos.length > 0 && <Chevron size={16} dir="down" />}
                        </button>
                        {atual && grupos.length > 0 && (
                          <div className="cap2-arvore__grupos">
                            {grupos.map((g, i) => (
                              <button key={g.titulo} type="button" className="cap2-arvore__grupo" onClick={() => onIrParaGrupo(i)}>
                                <span className="cap2-arvore__ponto cap2-arvore__ponto--pequeno" aria-hidden="true" />
                                <span className="cap2-arvore__texto">{g.titulo}</span>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
