import { useEffect, useRef, useState } from 'react'
import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import { IcoRec, CardRecurso, CardFavorito, chaveDe } from './components/RecursosBase.jsx'
import { ChipFiltro, ChipDisciplina, useFecharFora } from './components/RecursosFiltros.jsx'
import { PreviaRecurso, PainelDetalhes } from './components/RecursosPrevia.jsx'
import {
  FERRAMENTAS, OPCOES_ADICIONAR, OPCOES_FILTRO, ICONES_FORMATO, DISCIPLINAS, ACESSADOS, MEUS_CADERNOS, CADERNOS_POR_VEZ,
  favId, filtrar, filtrosAtivos, selecionados, resultados, MIN_BUSCA, sugestoesPara, cardsSugeridos, norm, SUBTIPOS, capaPara,
} from './lib/recursos.js'

// TELA-016 · Hub de Recursos (rodada 2, fase 7). Layout, textos e interação do artefato `recursos-v2` (perfil Professor).
// Estado no App (RI-2401, lib/recursosEstado.js); prévia, painel e menus são estado da tela, sem rota própria (como no artefato)
export default function Tela016HubRecursos({ estado, setEstado, onAbrirHash }) {
  const set = (p) => setEstado((e) => ({ ...e, ...(typeof p === 'function' ? p(e) : p) }))
  const { filtroSel, discs, termo, buscas, favoritos, acessadosN, cadernosN, resultadosN } = estado
  useEffect(() => { if (estado.previaAberta) setEstado((e) => ({ ...e, previaAberta: null })) }, [])
  const addRef = useRef(null)
  const buscaRef = useRef(null)
  const menuCardRef = useRef(null)
  const menuFavRef = useRef(null)
  const [menuAdd, setMenuAdd] = useState(false)
  const [filtroAberto, setFiltroAberto] = useState(null)
  const [texto, setTexto] = useState(termo)
  const [buscaAberta, setBuscaAberta] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [menu, setMenu] = useState(null) // { chave, item, x, y }
  const [menuFav, setMenuFav] = useState(null)
  const [previa, setPrevia] = useState(estado.previaAberta ?? null) // C-60: ao voltar da proposta, a prévia reabre
  const [painel, setPainel] = useState(null) // { item, soPainel }
  const [fechando, setFechando] = useState(false)
  const [dicaVista, setDicaVista] = useState(false)
  const [toast, setToast] = useState(null)
  const [topo, setTopo] = useState(false)
  const [topoHover, setTopoHover] = useState(false)
  const [grudado, setGrudado] = useState(false)
  const ferrRef = useRef(null)
  const [ferr, setFerr] = useState({ overflow: false, fim: false })
  const favRef = useRef(null)
  const [fav, setFav] = useState({ ini: true, fim: false })
  const barraRef = useRef(null)
  const timer = useRef(null)
  const campoRef = useRef(null)

  // C-62: clicar fora fecha os menus sem bloquear o clique (o botão ou link clicado responde de primeira). O gatilho do menu
  // do card conta como "dentro", para clicar nele de novo continuar fechando o menu
  useFecharFora(menuAdd, () => setMenuAdd(false), addRef)
  useFecharFora(buscaAberta, () => setBuscaAberta(false), buscaRef)
  useFecharFora(!!menu, () => setMenu(null), menuCardRef, menu?.el)
  useFecharFora(!!menuFav, () => setMenuFav(null), menuFavRef, menuFav?.el)

  const ativos = filtrosAtivos(filtroSel, discs)
  const modoResultado = !!termo || ativos.length > 0

  // "Carregando" breve (artefato: 700 ms nos filtros, 900 ms na busca)
  const pulso = (ms) => { clearTimeout(timer.current); setCarregando(true); timer.current = setTimeout(() => setCarregando(false), ms) }
  useEffect(() => () => clearTimeout(timer.current), [])

  // Ferramentas e Favoritos: setas conforme a rolagem
  const checarFerr = () => { const el = ferrRef.current; if (!el) return; setFerr({ overflow: el.scrollWidth > el.clientWidth + 4, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 }) }
  const checarFav = () => { const el = favRef.current; if (!el) return; setFav({ ini: el.scrollLeft <= 4, fim: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 }) }
  useEffect(() => {
    checarFerr(); checarFav()
    const r = () => { checarFerr(); checarFav() }
    window.addEventListener('resize', r)
    return () => window.removeEventListener('resize', r)
  }, [favoritos.length, modoResultado])

  // Botão "Voltar ao topo" e sombra da barra fixa
  useEffect(() => {
    const f = () => {
      setTopo(window.scrollY > 400)
      const el = barraRef.current
      setGrudado(!!el && el.getBoundingClientRect().top <= 0.5)
    }
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])

  // Esc fecha menus
  useEffect(() => {
    if (!menuAdd && !menu && !menuFav && !buscaAberta) return undefined
    const esc = (e) => { if (e.key === 'Escape') { setMenuAdd(false); setMenu(null); setMenuFav(null); setBuscaAberta(false) } }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menuAdd, menu, menuFav, buscaAberta])

  const ehFavorito = (item) => favoritos.some((f) => favId(f) === favId(item))
  const setFavorito = (item, on) => {
    set((e) => ({ favoritos: on ? [item, ...e.favoritos.filter((f) => favId(f) !== favId(item))] : e.favoritos.filter((f) => favId(f) !== favId(item)) }))
    setMenu(null); setMenuFav(null)
  }
  const posicao = (el) => { const r = el.getBoundingClientRect(); return { x: r.right, y: r.bottom } }
  // Foco: ao fechar prévia e painel, volta para o card (ou para o "…" do card) que abriu
  const origemFoco = useRef(null)
  const guardarOrigem = (el) => { if (!previa && !painel) origemFoco.current = el || document.activeElement }
  useEffect(() => {
    if (previa || painel) return
    const el = origemFoco.current
    origemFoco.current = null
    if (el && el.isConnected) el.focus()
  }, [previa, painel])
  const abrirPrevia = (item) => { guardarOrigem(); setMenu(null); setMenuFav(null); setPainel(null); setPrevia(item) }
  const ctx = {
    ehFavorito,
    menu,
    menuFav,
    abrirPrevia,
    alternarFavorito: (item, chave, el) => {
      if (!ehFavorito(item)) { setFavorito(item, true); return }
      setMenu(null)
      setMenuFav((m) => (m?.chave === chave ? null : { chave, item, el, ...posicao(el), y: posicao(el).y + 6 }))
    },
    abrirMenu: (item, chave, el) => { setMenuFav(null); setMenu((m) => (m?.chave === chave ? null : { chave, item, el, ...posicao(el) })) },
  }

  const marcarFiltro = (grupo) => (op) => { set((e) => ({ filtroSel: { ...e.filtroSel, [`${grupo}|${op}`]: !e.filtroSel[`${grupo}|${op}`] }, resultadosN: 30 })); if (!termo) pulso(700) }
  const limparGrupo = (grupo) => () => { set((e) => { const n = { ...e.filtroSel }; Object.keys(n).forEach((k) => { if (k.startsWith(`${grupo}|`)) delete n[k] }); return { filtroSel: n } }); if (!termo) pulso(700) }
  const marcarDisc = (d) => { set((e) => ({ discs: e.discs.includes(d) ? e.discs.filter((x) => x !== d) : [...e.discs, d], resultadosN: 30 })); if (!termo) pulso(700) }
  const limparFiltros = () => { set({ filtroSel: {}, discs: [] }); setFiltroAberto(null); if (!termo) pulso(700) }

  // Busca (artefato): sugestões só com 3 ou mais caracteres; Enter ou "Buscar" mostra "Resultados para {termo}"
  const q = texto.trim()
  const executar = (t) => {
    if (t.trim().length < MIN_BUSCA) return
    set((e) => ({ termo: t.trim(), buscas: [t.trim(), ...e.buscas.filter((b) => b !== t.trim())], resultadosN: 30 }))
    setTexto(t.trim()); setBuscaAberta(false); campoRef.current?.blur(); pulso(900)
  }
  const limparBusca = () => { setBuscaAberta(false); pulso(700); setTimeout(() => { set({ termo: '' }); setTexto('') }, 0) }
  const sugestoes = q.length >= MIN_BUSCA ? sugestoesPara(q, buscas) : []
  const sugCards = q.length >= MIN_BUSCA ? cardsSugeridos(q, buscas) : []

  const lista = modoResultado ? resultados({ termo, filtroSel, discs }) : []
  const favFiltrados = filtrar(favoritos, filtroSel, discs)
  const acessados = filtrar(ACESSADOS, filtroSel, discs)
  const maxAcessados = Math.min(24, acessados.length)

  const fecharPainel = () => {
    if (fechando) return
    setFechando(true)
    setTimeout(() => { setFechando(false); setPainel((p) => { if (p?.soPainel) setPrevia(null); return null }) }, 250)
  }
  const alternarPainel = () => { if (painel && !fechando) fecharPainel(); else { setDicaVista(true); setPainel({ item: previa, soPainel: false }) } }
  const mostrarToast = (msg) => {
    setPainel(null); if (painel?.soPainel) setPrevia(null)
    setToast(msg)
    setTimeout(() => setToast(null), 4000)
  }

  return (
    <div className="tela" data-tela="TELA-016">
      <MenuLateral ativo="Recursos" hub="Recursos" />
      <BarraSuperior />
      <main className="conteudo conteudo--recursos">
        <div className="rec-topo">
          <div>
            <h1 className="rec-titulo">Recursos</h1>
            <p className="rec-subtitulo">Ferramentas e materiais complementares para a sua rotina</p>
          </div>
          <div className="rec-add-raiz" ref={addRef}>
            <button type="button" className="rec-btn-adicionar" aria-expanded={menuAdd} onClick={() => setMenuAdd(!menuAdd)}>
              <IcoRec nome="add-01" size={18} />Adicionar<IcoRec nome="arrow-down-01" size={18} />
            </button>
            {menuAdd && (
              <>
                <div className="rec-menu-add">
                  {OPCOES_ADICIONAR.map((o, i) => {
                    if (o.titulo) return <span key={i} className="rec-menu-add__cab">{o.titulo}</span>
                    if (o.divisor) return <span key={i} className="rec-menu-add__div" />
                    // Sem destino no protótipo: estático (mão e hover, fora do Tab, não faz nada)
                    return <div key={i} className="rec-menu-add__item"><IcoRec nome={o.icone} size={18} /><span>{o.rotulo}</span></div>
                  })}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Ferramentas: só hover, sem destino (RI-2411) */}
        <div className="rec-ferramentas">
          <div className="rec-ferramentas__trilho" ref={ferrRef} onScroll={checarFerr}>
            {FERRAMENTAS.map((f) => (
              <div key={f.titulo} className="rec-ferramenta">
                <span className="rec-ferramenta__ico"><IcoRec nome={f.icone} size={20} /></span>
                <span className="rec-ferramenta__txt"><span>{f.titulo}</span><span>{f.desc}</span></span>
              </div>
            ))}
          </div>
          {ferr.overflow && (
            <button
              type="button"
              className="rec-ferramentas__seta"
              aria-label={ferr.fim ? 'Voltar ao início' : 'Próximas ferramentas'}
              onClick={() => { const el = ferrRef.current; el.scrollTo({ left: ferr.fim ? 0 : el.scrollLeft + el.clientWidth * 0.7, behavior: 'smooth' }) }}
            >
              <IcoRec nome={ferr.fim ? 'arrow-left-01' : 'arrow-right-01'} size={18} />
            </button>
          )}
        </div>

        {/* RI-2402: o professor só vê a aba Biblioteca (o artefato esconde Documentos no perfil Professor) */}
        <div className="rec-abas" role="tablist">
          <span className="rec-aba rec-aba--ativa" role="tab" aria-selected="true">Biblioteca</span>
        </div>

        <div ref={barraRef} className={`rec-barra${modoResultado || carregando ? ' rec-barra--fixa' : ''}${grudado && (modoResultado || carregando) ? ' rec-barra--sombra' : ''}`}>
          <div className="rec-busca-wrap" ref={buscaRef}>
            <div className={`rec-busca${buscaAberta ? ' rec-busca--aberta' : ''}`} onClick={() => { setBuscaAberta(true); campoRef.current?.focus() }}>
              <IcoRec nome="search-01" size={18} className="rec-busca__lupa" />
              <input
                ref={campoRef}
                value={texto}
                onChange={(e) => { setTexto(e.target.value); setBuscaAberta(true) }}
                onFocus={() => setBuscaAberta(true)}
                onKeyDown={(e) => { if (e.key === 'Enter') executar(texto) }}
                placeholder={buscaAberta ? '' : 'Pesquise por cadernos e outros formatos de conteúdo'}
                aria-label="Pesquise por cadernos e outros formatos de conteúdo"
              />
              {termo && !buscaAberta && <button type="button" className="rec-busca__limpar" onClick={(e) => { e.stopPropagation(); limparBusca() }}>Limpar busca</button>}
              {buscaAberta && q && <button type="button" className="rec-busca__x" aria-label="Limpar texto" onClick={(e) => { e.stopPropagation(); setTexto('') }}><IcoRec nome="cancel-01" size={14} /></button>}
              {buscaAberta && <button type="button" className={`rec-busca__buscar${q.length >= MIN_BUSCA ? ' rec-busca__buscar--ativo' : ''}`} aria-disabled={q.length < MIN_BUSCA} onClick={(e) => { e.stopPropagation(); executar(texto) }}>Buscar</button>}
            </div>
            {buscaAberta && (
              <>
                <div className="rec-sugestoes">
                  {q.length >= MIN_BUSCA ? (
                    <div className="rec-sugestoes__grade">
                      <div className="rec-sugestoes__lista">
                        {sugestoes.length === 0 && sugCards.length === 0 && <div className="rec-sugestoes__nada">Nenhuma sugestão para exibir</div>}
                        {sugestoes.map((s) => {
                          const i = norm(s.termo).indexOf(norm(q))
                          return (
                            <button key={s.termo} type="button" className="rec-sugestao" onClick={() => executar(s.termo)}>
                              {s.recente && <IcoRec nome="time-quarter-pass" size={17} className="rec-sugestao__ico" />}
                              <span>{i >= 0 ? <>{s.termo.slice(0, i)}<b>{s.termo.slice(i, i + q.length)}</b>{s.termo.slice(i + q.length)}</> : s.termo}</span>
                            </button>
                          )
                        })}
                      </div>
                      {sugCards.length > 0 && (
                        <div className="rec-sugestoes__cards">
                          <div className="rec-sugestoes__rotulo">Melhores resultados</div>
                          <div className="rec-sugestoes__mini">
                            {sugCards.map((b, j) => (
                              <button key={j} type="button" className="rec-mini" onClick={() => { setBuscaAberta(false); abrirPrevia(b) }}>
                                {b.tipo ? (
                                  <span className="rec-mini__topo"><span className="rec-mini__ico" style={{ backgroundColor: (SUBTIPOS[b.tipo] || {}).bg, backgroundImage: `url(${(SUBTIPOS[b.tipo] || {}).icone})` }} />{b.tipo}</span>
                                ) : (
                                  <span className="rec-mini__capa"><img src={capaPara(`sug-${j}`)} alt="" draggable={false} /></span>
                                )}
                                <span className="rec-mini__corpo"><strong>{b.titulo}</strong><span>{b.meta2}</span></span>
                              </button>
                            ))}
                          </div>
                          <div className="rec-sugestoes__todos"><button type="button" className="rec-link-limpar" onClick={() => executar(texto)}>Ver todos os resultados</button></div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div>
                      <div className="rec-sugestoes__recentes-cab">
                        <span>Buscas recentes</span>
                        {buscas.length > 0 && <button type="button" className="rec-link-limpar rec-link-limpar--peq" onClick={() => set({ buscas: [] })}>Limpar histórico</button>}
                      </div>
                      {buscas.slice(0, 6).map((b, i) => (
                        <div key={b} className="rec-sugestao rec-sugestao--recente">
                          <IcoRec nome="time-quarter-pass" size={17} className="rec-sugestao__ico" />
                          <span>{b}</span>
                          <button type="button" className="rec-sugestao__remover" aria-label={`Remover ${b}`} onClick={(e) => { e.stopPropagation(); set((est) => ({ buscas: est.buscas.filter((_, k) => k !== i) })) }}><IcoRec nome="cancel-01" size={15} /></button>
                        </div>
                      ))}
                      {buscas.length === 0 && <div className="rec-sugestoes__nada rec-sugestoes__nada--recentes">Não há buscas recentes</div>}
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
          <div className="rec-filtros">
            {['Formato', 'Série'].map((g) => (
              <ChipFiltro
                key={g} rotulo={g} opcoes={OPCOES_FILTRO[g]} marcados={selecionados(filtroSel, g)} icones={g === 'Formato' ? ICONES_FORMATO : null}
                aberto={filtroAberto === g} onAlternar={() => setFiltroAberto(filtroAberto === g ? null : g)} onFechar={() => setFiltroAberto(null)}
                onMarcar={marcarFiltro(g)} onLimpar={limparGrupo(g)}
              />
            ))}
            <ChipDisciplina
              opcoes={DISCIPLINAS} marcados={discs} aberto={filtroAberto === 'Disciplina'}
              onAlternar={() => setFiltroAberto(filtroAberto === 'Disciplina' ? null : 'Disciplina')} onFechar={() => setFiltroAberto(null)}
              onMarcar={marcarDisc} onLimpar={() => { set({ discs: [] }); if (!termo) pulso(700) }}
            />
            <ChipFiltro
              rotulo="Coleção" opcoes={OPCOES_FILTRO['Coleção']} marcados={selecionados(filtroSel, 'Coleção')}
              aberto={filtroAberto === 'Coleção'} onAlternar={() => setFiltroAberto(filtroAberto === 'Coleção' ? null : 'Coleção')} onFechar={() => setFiltroAberto(null)}
              onMarcar={marcarFiltro('Coleção')} onLimpar={limparGrupo('Coleção')}
            />
            <button type="button" className="rec-limpar-filtros" onClick={limparFiltros}>Limpar filtros</button>
          </div>
        </div>

        <div className="rec-biblioteca">
          {carregando && (
            <div className="rec-grade">{Array.from({ length: 8 }, (_, k) => <div key={k} className="rec-sk-card"><div className="sk" style={{ height: 53 }} /><div className="rec-sk-card__corpo"><div className="sk" style={{ height: 12, width: '78%' }} /><div className="sk" style={{ height: 10, width: '52%', marginTop: 10 }} /><div className="sk" style={{ height: 10, width: '64%', marginTop: 8 }} /></div></div>)}</div>
          )}

          {!carregando && modoResultado && (
            <div>
              <div className="rec-res-titulo">Resultados para <strong>{termo || (ativos.length <= 3 ? ativos.join(', ') : `${ativos.slice(0, 3).join(', ')} e mais ${ativos.length - 3} filtro${ativos.length - 3 > 1 ? 's' : ''}`)}</strong></div>
              <div className="rec-grade rec-grade--res">{lista.slice(0, resultadosN).map((b, j) => <CardRecurso key={j} item={b} chave={chaveDe(`res${j}`, b)} ctx={ctx} />)}</div>
              <div className="rec-mais-wrap">
                <button type="button" className="rec-mostrar-mais" disabled={lista.length <= resultadosN} onClick={() => set({ resultadosN: resultadosN + 30 })}><IcoRec nome="arrow-down-02" size={16} />Mostrar mais</button>
              </div>
            </div>
          )}

          {!carregando && !modoResultado && (
            <>
              <section className="rec-secao rec-secao--fav" aria-label="Favoritos">
                <div className="rec-secao__cab">
                  <h2 className="rec-secao__titulo">Favoritos</h2>
                  {favFiltrados.length > 3 && (
                    <div className="rec-setas">
                      <button type="button" className="rec-seta" aria-label="Anteriores" title="Anteriores" disabled={fav.ini} onClick={() => favRef.current?.scrollTo({ left: Math.max(0, favRef.current.scrollLeft - favRef.current.clientWidth * 0.9), behavior: 'smooth' })}><IcoRec nome="arrow-left-01" size={18} /></button>
                      <button type="button" className="rec-seta" aria-label="Próximos" title="Próximos" disabled={fav.fim} onClick={() => favRef.current?.scrollTo({ left: favRef.current.scrollLeft + favRef.current.clientWidth * 0.9, behavior: 'smooth' })}><IcoRec nome="arrow-right-01" size={18} /></button>
                    </div>
                  )}
                </div>
                {favFiltrados.length > 0 && (
                  <div className="rec-fav-trilho" ref={favRef} onScroll={checarFav}>
                    {favFiltrados.map((b) => <CardFavorito key={favId(b)} item={b} chave={chaveDe('fav', b)} ctx={ctx} />)}
                  </div>
                )}
                {favoritos.length === 0 && (
                  <div className="rec-fav-vazio"><IcoRec nome="star" size={18} /><span>Conteúdos marcados como favoritos serão exibidos aqui.</span></div>
                )}
              </section>

              <section aria-label="Acessados recentemente">
                <h2 className="rec-secao__titulo">Acessados recentemente</h2>
                <div className="rec-grade">{acessados.slice(0, acessadosN).map((b, j) => <CardRecurso key={j} item={b} chave={chaveDe(`rec${j}`, b)} ctx={ctx} />)}</div>
                {acessados.length > 0 && (
                  <div className="rec-mais-wrap">
                    <button type="button" className="rec-mostrar-mais" disabled={acessados.length <= acessadosN} onClick={() => set({ acessadosN: Math.min(maxAcessados, acessadosN + 4) })}><IcoRec nome="arrow-down-02" size={16} />Mostrar mais</button>
                  </div>
                )}
              </section>

              <section className="rec-secao rec-secao--cadernos" aria-label="Meus cadernos">
                <h2 className="rec-secao__titulo rec-secao__titulo--17">Meus cadernos</h2>
                <div className="rec-grade rec-grade--cadernos">{MEUS_CADERNOS.slice(0, cadernosN).map((b, j) => <CardRecurso key={j} item={b} chave={chaveDe(`cad${j}`, b)} ctx={ctx} />)}</div>
                {MEUS_CADERNOS.length > cadernosN && (
                  <div className="rec-mais-wrap">
                    <button type="button" className="rec-mostrar-mais rec-mostrar-mais--cad" onClick={() => set({ cadernosN: cadernosN + CADERNOS_POR_VEZ })}><IcoRec nome="arrow-down-02" size={16} />Mostrar mais</button>
                  </div>
                )}
              </section>
            </>
          )}
        </div>
      </main>

      {topo && (
        <div className="rec-topo-btn-wrap">
          <button type="button" className="rec-topo-btn" aria-label="Voltar ao topo" title="Voltar ao topo" onMouseEnter={() => setTopoHover(true)} onMouseLeave={() => setTopoHover(false)} onFocus={() => setTopoHover(true)} onBlur={() => setTopoHover(false)} onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>
            <IcoRec nome="arrow-up-02" size={18} /><span className={`rec-topo-btn__txt${topoHover ? ' rec-topo-btn__txt--on' : ''}`}>Voltar ao topo</span>
          </button>
        </div>
      )}

      {menu && (
        <>
          <div className="rec-menu-card" ref={menuCardRef} role="menu" style={{ left: menu.x, top: menu.y }}>
            <button type="button" role="menuitem" className="rec-menu-card__item" onClick={() => { const it = menu.item; guardarOrigem(menu.el); setMenu(null); setDicaVista(true); setPrevia(null); setPainel({ item: it, soPainel: true }) }}>
              <IcoRec nome="arrow-right-01" size={18} /><span>Ver detalhes</span>
            </button>
            <button type="button" role="menuitem" className="rec-menu-card__item" onClick={() => setFavorito(menu.item, !ehFavorito(menu.item))}>
              <IcoRec nome="star" size={18} /><span>{ehFavorito(menu.item) ? 'Remover favorito' : 'Favoritar'}</span>
            </button>
          </div>
        </>
      )}
      {menuFav && (
        <>
          <div className="rec-menu-card rec-menu-card--fav" ref={menuFavRef} role="menu" style={{ left: menuFav.x, top: menuFav.y }}>
            <button type="button" role="menuitem" className="rec-menu-card__item rec-menu-card__item--fav" onClick={() => setFavorito(menuFav.item, false)}>
              <IcoRec nome="star-off" size={16} />Remover favorito
            </button>
          </div>
        </>
      )}

      {previa && !painel?.soPainel && (
        <PreviaRecurso
          key={`previa:${favId(previa)}`}
          item={previa}
          detalhesAbertos={!!painel && !fechando}
          dicaVista={dicaVista}
          onFechar={() => { setPrevia(null); setPainel(null) }}
          onAlternarDetalhes={alternarPainel}
          onAbrirAtividade={(href) => { setEstado((e) => ({ ...e, previaAberta: previa })); onAbrirHash(href, { daPrevia: true }) }}
        />
      )}
      {painel && (
        <PainelDetalhes
          key={`painel:${favId(painel.item)}`}
          item={painel.item}
          fechando={fechando}
          onFechar={fecharPainel}
          onAbrirLinha={(href) => onAbrirHash(href)}
          onAbrirPrevia={(c) => { setPainel(null); setPrevia(c) }}
          onToast={mostrarToast}
        />
      )}
      {toast && (
        <div className="rec-toast" role="status">
          <IcoRec nome="checkmark-circle-02" size={20} className="rec-toast__ico" />
          <span>{toast}</span>
          <button type="button" className="rec-toast__fechar" aria-label="Fechar" onClick={() => setToast(null)}><IcoRec nome="cancel-01" size={16} /></button>
        </div>
      )}
    </div>
  )
}
