import { useEffect, useMemo, useRef, useState } from 'react'
import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import MenuFiltro from './components/MenuFiltro.jsx'
import { useFecharFora } from './components/useFecharFora.js'
import CardCaderno from './components/CardCaderno.jsx'
import CardTurma from './components/CardTurma.jsx'
import { hashSerie } from './lib/rotas.js'
import { Chevron, Diary, Video, Sparkle, Search, XIcone, Dots, HelpCircle } from './components/Icons.jsx'
import {
  ANO_PADRAO, SEGMENTO_PADRAO, SERIES, BUSCA_MIN, BUSCA_ATRASO_MS,
  ESTADO_PADRAO_HUB_TURMAS, ehPadraoHubTurmas, gruposDoHub, rotuloChip,
} from './lib/hub.js'

const CFG_SERIE = { multi: true, base: 'Série', opcoes: SERIES }
const ITENS_EXIBIR = [['turno', 'Turno'], ['est', 'Estudantes'], ['mats', 'Nome dos cadernos']]

// Estado elevado ao App.jsx (RI-2106: sobrevive à ida a outra tela pelo menu e à volta; recarregar volta ao padrão)
export default function Tela001HubTurmas({ estado, setEstado }) {
  const [menu, setMenu] = useState(null) // 'ano' | 'segmento' | 'serie' | 'exibicao' | `serie:${nome}`
  const [verMais, setVerMais] = useState(false)
  const campoBusca = useRef(null)
  const set = (parcial) => setEstado((e) => ({ ...e, ...parcial }))
  const grupos = useMemo(() => gruposDoHub(estado), [estado])

  // RI-2109: a lista só muda com 3 ou mais caracteres, 400 ms depois da última tecla; vazio limpa
  useEffect(() => {
    const q = estado.busca.trim()
    if (q === estado.buscaAplicada || (q.length > 0 && q.length < BUSCA_MIN)) return
    const id = setTimeout(() => set({ buscaAplicada: q }), BUSCA_ATRASO_MS)
    return () => clearTimeout(id)
  }, [estado.busca, estado.buscaAplicada])

  useEffect(() => { if (estado.buscaAberta) campoBusca.current?.focus() }, [estado.buscaAberta])

  // Esc fecha o menu aberto
  useEffect(() => {
    if (!menu) return
    const esc = (ev) => { if (ev.key === 'Escape') setMenu(null) }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [menu])

  // Botão flutuante "Ver mais": aparece enquanto houver conteúdo abaixo da janela
  useEffect(() => {
    const atualizar = () => setVerMais(window.innerHeight + window.scrollY < document.documentElement.scrollHeight - 80)
    atualizar()
    window.addEventListener('scroll', atualizar, { passive: true })
    window.addEventListener('resize', atualizar)
    const obs = new ResizeObserver(atualizar)
    obs.observe(document.body)
    return () => { window.removeEventListener('scroll', atualizar); window.removeEventListener('resize', atualizar); obs.disconnect() }
  }, [])

  const limpar = () => { set({ ...ESTADO_PADRAO_HUB_TURMAS }); setMenu(null) }
  const fecharBusca = () => set({ busca: '', buscaAplicada: '', buscaAberta: false })
  const emCadernos = estado.visao === 'cadernos'
  const alternar = (nome) => setMenu(menu === nome ? null : nome)
  // C-62: Exibição e o "…" da série fecham ao clicar fora sem bloquear o clique (o chip com menu aberto conta como "dentro")
  useFecharFora(menu === 'exibicao' || String(menu).startsWith('serie:'), () => setMenu(null), () => document.querySelector('.chip-wrap:has([aria-expanded="true"])'))

  return (
    <div className="tela" data-tela="TELA-001">
      <MenuLateral hub="Turmas" />
      <BarraSuperior />
      <main className="conteudo">
        <h1 className="hub-turmas__titulo">Turmas</h1>

        <div className="atalhos hub-turmas__atalhos">
          <span className="atalho"><Diary />Diário de turma</span>
          <span className="atalho"><Video />Salas virtuais</span>
          <span className="atalho"><Sparkle />Apoio Inteligente</span>
        </div>

        <div className="hub-turmas__filtros">
          {estado.buscaAberta ? (
            <label className="hub-turmas__busca">
              <Search size={16} />
              <input
                ref={campoBusca}
                value={estado.busca}
                onChange={(e) => set({ busca: e.target.value })}
                placeholder="Buscar turma, disciplina ou caderno"
                aria-label="Buscar turma, disciplina ou caderno"
              />
              <button type="button" className="hub-turmas__fechar" onClick={fecharBusca} aria-label="Fechar busca"><XIcone size={14} /></button>
            </label>
          ) : (
            <button type="button" className="hub-turmas__lupa" onClick={() => set({ buscaAberta: true })} aria-label="Buscar" title="Buscar"><Search size={17} /></button>
          )}

          <div className="chip-wrap">
            <button type="button" className="chip chip--ativo" aria-expanded={menu === 'ano'} onClick={() => alternar('ano')}>
              {String(estado.ano)}<Chevron size={16} dir={menu === 'ano' ? 'up' : 'down'} />
            </button>
            {menu === 'ano' && (
              <MenuFiltro opcoes={[String(ANO_PADRAO)]} multi={false} aplicado={String(estado.ano)} padrao={String(ANO_PADRAO)} base="Ano" onAplicar={() => setMenu(null)} />
            )}
          </div>
          <div className="chip-wrap">
            <button type="button" className="chip chip--ativo" aria-expanded={menu === 'segmento'} onClick={() => alternar('segmento')}>
              {estado.segmento}<Chevron size={16} dir={menu === 'segmento' ? 'up' : 'down'} />
            </button>
            {menu === 'segmento' && (
              <MenuFiltro opcoes={[SEGMENTO_PADRAO]} multi={false} aplicado={estado.segmento} padrao={SEGMENTO_PADRAO} base="Segmento" onAplicar={() => setMenu(null)} />
            )}
          </div>
          <div className="chip-wrap">
            <button type="button" className={`chip${estado.series.length ? ' chip--ativo' : ''}`} aria-expanded={menu === 'serie'} onClick={() => alternar('serie')}>
              {rotuloChip(CFG_SERIE, estado.series)}<Chevron size={16} dir={menu === 'serie' ? 'up' : 'down'} />
            </button>
            {menu === 'serie' && (
              <MenuFiltro opcoes={SERIES} multi aplicado={estado.series} base="Série" onAplicar={(v) => { set({ series: v }); setMenu(null) }} />
            )}
          </div>
          {!ehPadraoHubTurmas(estado) && <button type="button" className="hub-turmas__limpar" onClick={limpar}>Limpar filtros</button>}

          <div className="hub-turmas__direita">
          <div className="chip-wrap">
            <button type="button" className="hub-turmas__exibicao" aria-expanded={menu === 'exibicao'} onClick={() => alternar('exibicao')}>
              Exibição<Chevron size={16} dir={menu === 'exibicao' ? 'up' : 'down'} />
            </button>
            {menu === 'exibicao' && (
              <>
                <div className="hub-turmas__menu hub-turmas__menu--direita" role="group" aria-label="Exibição">
                  <div className="hub-turmas__menu-titulo">Visualizar por</div>
                  {[['cadernos', 'Cadernos'], ['turmas', 'Turmas']].map(([v, rotulo]) => (
                    <label key={v} className="hub-turmas__opcao">
                      <input type="radio" name="visao" checked={estado.visao === v} onChange={() => set({ visao: v })} />
                      <span>{rotulo}</span>
                    </label>
                  ))}
                  <div className="hub-turmas__sep" />
                  <div className="hub-turmas__menu-titulo">Exibir na lista</div>
                  {ITENS_EXIBIR.map(([k, rotulo]) => (
                    <label key={k} className={`hub-turmas__opcao${emCadernos ? ' hub-turmas__opcao--off' : ''}`}>
                      <input type="checkbox" disabled={emCadernos} checked={estado.exibir[k]} onChange={() => set({ exibir: { ...estado.exibir, [k]: !estado.exibir[k] } })} />
                      <span>{rotulo}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </div>
          <button type="button" className="hub-turmas__ordem" onClick={() => set({ ordem: estado.ordem === 'menor' ? 'maior' : 'menor' })}>
            {estado.ordem === 'menor' ? 'Menor primeiro' : 'Maior primeiro'}
            <Chevron size={16} dir={estado.ordem === 'menor' ? 'down' : 'up'} />
          </button>
          </div>
        </div>

        {grupos.length === 0 ? (
          <div className="hub-turmas__vazio" role="status">
            <p>Nenhum resultado encontrado</p>
            <button type="button" className="btn btn--secundario" onClick={limpar}>Limpar filtros</button>
          </div>
        ) : (
          <div className="hub-turmas__lista">
            {grupos.map((g) => (
              <section key={g.serie} className="hub-turmas__serie" aria-label={g.serie}>
                <div className="hub-turmas__serie-topo">
                  <h2>
                    <a className="hub-turmas__serie-link" href={hashSerie(g.serie)} aria-label={`Abrir visão geral de ${g.serie}`} title="Abrir visão geral">
                      <span>{g.serie}</span><Chevron size={18} dir="right" />
                    </a>
                  </h2>
                  <div className="chip-wrap">
                    <button type="button" className="hub-turmas__mais" aria-label="Mais ações da série" title="Mais ações" aria-expanded={menu === `serie:${g.serie}`} onClick={() => alternar(`serie:${g.serie}`)}>
                      <Dots />
                    </button>
                    {menu === `serie:${g.serie}` && (
                      <>
                        <div className="hub-turmas__menu" style={{ left: 0 }}>
                          <div className="hub-turmas__estatico">Criar caderno</div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
                {g.cards ? (
                  <div className="hub-turmas__grade-cadernos">
                    {g.cards.map(({ caderno, turmas }) => <CardCaderno key={`${caderno.id}|${caderno.colecao}|${turmas[0].id}`} caderno={caderno} turmas={turmas} />)}
                  </div>
                ) : (
                  <div className="hub-turmas__grade-turmas" style={{ '--colunas': Math.min(g.turmas.length, estado.exibir.mats ? 2 : 3), '--colunas-tags': g.turmas.length === 1 ? 4 : 3 }}>
                    {g.turmas.map(({ turma, cadernos }) => <CardTurma key={turma.id} turma={turma} cadernos={cadernos} exibir={estado.exibir} />)}
                  </div>
                )}
              </section>
            ))}
          </div>
        )}

        <p className="hub-turmas__aviso"><HelpCircle size={16} />Faltam turmas nesta página? Fale com o coordenador da escola.</p>
      </main>

      {verMais && (
        <div className="hub-turmas__flutuante">
          <button type="button" onClick={() => window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' })}>
            Ver mais<Chevron size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
