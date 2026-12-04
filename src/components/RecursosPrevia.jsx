import { useEffect, useMemo, useRef, useState } from 'react'
import { IcoRec } from './RecursosBase.jsx'
import { Caixa, useEsc, useFecharFora } from './RecursosFiltros.jsx'
import capaBiologia from '../assets/recursos/capa-biologia-2.png'
import iconeIa from '../assets/recursos/icon-ai-desc.png'
import {
  INDICE_EXEMPLO, FORMATOS_PREVIA, PREVIA_EXEMPLO, previaDoLab, descricaoDe, camposDetalhes, linhasEmUso, cadernoDoConteudo,
  CADERNOS_REFERENCIA, capaPara, SIMBOLO_MARCA, NOME_MARCA, SERIES_ADD, DISCIPLINAS_ADD, cadernosParaAdicionar, SECOES_ADD,
} from '../lib/recursos.js'
import capaCoc from '../assets/recursos/capa-cadernos-coc.svg'
import capaPrototipo from '../assets/caderno-capa.png'
import marca from '../marca.js'

// Itens da lista de conteúdo (só hover; o artefato não liga a nada)
function ItemPrevia({ it, onAbrir }) {
  if (it.href) {
    return (
      <button type="button" className="rec-previa__item rec-previa__item--link" onClick={() => onAbrir(it.href)}>
        <span className="rec-previa__item-ico" style={{ background: it.bg, color: it.fg }}><IcoRec nome={it.icone} size={20} /></span>
        <span className="rec-previa__item-txt"><strong>{it.titulo}</strong><span>{it.sub}</span></span>
      </button>
    )
  }
  return (
    <div className={`rec-previa__item${it.estatico ? ' rec-previa__item--estatico' : ''}`}>
      <span className="rec-previa__item-ico" style={{ background: it.bg, color: it.fg }}><IcoRec nome={it.icone} size={20} /></span>
      <span className="rec-previa__item-txt"><strong>{it.titulo}</strong><span>{it.sub}</span></span>
    </div>
  )
}

// Pré-visualização (tela cheia, sem rota própria, como no artefato). `item` = caderno ou conteúdo
export function PreviaRecurso({ item, detalhesAbertos, onFechar, onAlternarDetalhes, dicaVista, onAbrirAtividade }) {
  const [dicaHover, setDicaHover] = useState(false)
  const [preDica, setPreDica] = useState(false)
  const conteudo = !!item.tipo
  const link = conteudo && ['Objeto digital', 'Link'].includes(item.tipo)
  const previa = useMemo(() => (item.lab ? previaDoLab(item) : { indice: INDICE_EXEMPLO, ...PREVIA_EXEMPLO }), [item])
  const irPara = (id) => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  const aoTeclar = (id) => (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); irPara(id) } }
  const voltarRef = useRef(null)
  const detalhesRef = useRef(null)
  const detalhesAntes = useRef(detalhesAbertos)
  useEffect(() => { voltarRef.current?.focus() }, [])
  // Painel fechado: o foco volta para "Detalhes"
  useEffect(() => {
    if (detalhesAntes.current && !detalhesAbertos) detalhesRef.current?.focus()
    detalhesAntes.current = detalhesAbertos
  }, [detalhesAbertos])
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape' && !detalhesAbertos) onFechar() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [detalhesAbertos, onFechar])
  const mostrarDica = (!detalhesAbertos && !dicaVista) || dicaHover
  const textoPre = conteudo
    ? 'Você está visualizando o conteúdo. Para fazer agendamentos ou adicioná-lo em matérias, clique em Detalhes.'
    : 'Você está visualizando o caderno. Para fazer agendamentos ou adicionar novos conteúdos, clique em Detalhes e acesse uma matéria.'
  return (
    <div className="rec-previa" role="dialog" aria-modal="true" aria-label={item.titulo}>
      <div className="rec-previa__barra">
        <button ref={voltarRef} type="button" className="rec-previa__voltar" aria-label="Voltar" onClick={onFechar}><IcoRec nome="arrow-left-02" size={19} /></button>
        <div className="rec-previa__nome"><div>{item.titulo}</div><div>{item.meta1}</div></div>
        <div className="rec-previa__rotulo">
          {conteudo ? 'Pré-visualização do conteúdo' : 'Pré-visualização do caderno'}
          <span className="rec-previa__info" tabIndex={0} aria-label={textoPre} onMouseEnter={() => setPreDica(true)} onMouseLeave={() => setPreDica(false)} onFocus={() => setPreDica(true)} onBlur={() => setPreDica(false)}><IcoRec nome="information-circle" size={17} /></span>
          {preDica && <div className="rec-previa__pre-dica" role="tooltip">{textoPre}</div>}
        </div>
        <div className="rec-previa__det">
          <button
            type="button"
            ref={detalhesRef}
            className={`rec-btn-detalhes${detalhesAbertos ? ' rec-btn-detalhes--ativo' : ''}`}
            aria-expanded={detalhesAbertos}
            onClick={onAlternarDetalhes}
            onMouseEnter={() => setDicaHover(true)}
            onMouseLeave={() => setDicaHover(false)}
          >
            <IcoRec nome="information-circle" size={17} />Detalhes
          </button>
          {mostrarDica && <div className="rec-previa__dica" role="tooltip">Veja mais informações sobre este conteúdo</div>}
        </div>
      </div>

      {!conteudo && (
        <div className="rec-previa__caderno">
          <aside className="rec-previa__lateral">
            <div className="rec-previa__capa">
              <img src={capaBiologia} alt="" />
              <div className="rec-previa__capa-txt">
                <span className="rec-previa__livro" />
                <div><div className="rec-previa__capa-nome">{item.titulo}</div><div>{item.meta1}</div><div>{item.meta2}</div></div>
              </div>
            </div>
            <div className="rec-previa__indice">
              <div className="rec-previa__indice-titulo">Índice</div>
              <div className="rec-previa__livro1"><span className="rec-previa__ponto" /><span>Livro 1</span><IcoRec nome="arrow-down-01" size={17} /></div>
              <div className="rec-previa__arvore">
                {previa.indice.map((c, i) => {
                  const lab = !!previa.grupos
                  const idCap = `prev-c${i}`
                  const ligacao = (id) => (lab ? { role: 'button', tabIndex: 0, onClick: () => irPara(id), onKeyDown: aoTeclar(id) } : {})
                  return (
                    <div key={c.rotulo}>
                      <div className="rec-previa__cap" {...ligacao(idCap)}><span className="rec-previa__anel" /><span>{c.rotulo}</span><IcoRec nome="arrow-down-01" size={15} /></div>
                      <div className="rec-previa__mods">
                        {c.modulos.map((m, j) => <div key={m} className="rec-previa__mod" {...ligacao(`${idCap}-e${j}`)}><span className="rec-previa__pontinho" /><span>{m}</span></div>)}
                      </div>
                    </div>
                  )
                })}
              </div>
              <div className="rec-previa__livro2"><span className="rec-previa__ponto rec-previa__ponto--escuro" /><span>Livro 2</span><IcoRec nome="arrow-down-01" size={17} /></div>
            </div>
          </aside>
          <div className="rec-previa__conteudo">
            <div className="rec-previa__formatos">
              {FORMATOS_PREVIA.map(([r, ic]) => <span key={r} className="rec-previa__formato"><IcoRec nome={ic} size={16} />{r}</span>)}
            </div>
            <div className="rec-previa__h-livro">Livro 1</div>
            {previa.grupos && <div className="rec-previa__lista">{previa.livro.map((it) => <ItemPrevia key={it.titulo} it={it} />)}</div>}
            {previa.grupos ? previa.grupos.map((g, i) => (
              <div key={g.capitulo} className="rec-previa__recuo">
                <div id={`prev-c${i}`} className="rec-previa__h-cap">{g.capitulo}</div>
                {g.eixos.map((e, j) => (
                  <div key={e.eixo}>
                    <div id={`prev-c${i}-e${j}`} className="rec-previa__h-mod"><span className="rec-previa__canto" />{e.eixo}</div>
                    <div className="rec-previa__lista rec-previa__lista--mod">{e.atividades.map((it) => <ItemPrevia key={it.href} it={it} onAbrir={onAbrirAtividade} />)}</div>
                  </div>
                ))}
              </div>
            )) : (
              <>
                <div className="rec-previa__lista">{previa.livro.map((it, i) => <ItemPrevia key={i} it={it} />)}</div>
                <div className="rec-previa__recuo">
                  <div className="rec-previa__h-cap">{previa.capituloTitulo}</div>
                  <div className="rec-previa__lista">{previa.capitulo.map((it, i) => <ItemPrevia key={i} it={it} />)}</div>
                  <div className="rec-previa__h-mod"><span className="rec-previa__canto" />{previa.moduloTitulo}</div>
                  <div className="rec-previa__lista rec-previa__lista--mod">{previa.modulo.map((it, i) => <ItemPrevia key={i} it={it} />)}</div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {link && (
        <div className="rec-previa__link-area">
          <div className="rec-previa__link-caixa">
            <div className="rec-previa__link-nome">{item.titulo}</div>
            <div className="rec-previa__link-url">{urlDe(item)}</div>
            <div className="rec-previa__link-acoes">
              <span className="rec-previa__copiar"><IcoRec nome="copy-01" size={18} />Copiar URL</span>
              <span className="rec-previa__acessar"><IcoRec nome="link-02" size={18} />Acessar link</span>
            </div>
          </div>
        </div>
      )}

      {conteudo && !link && (
        <div className="rec-previa__video-area">
          <div className="rec-previa__video">
            <div className="rec-previa__video-titulo">SEMÂNTICA</div>
            <span className="rec-previa__play"><IcoRec nome="play" size={40} /></span>
          </div>
          <div className="rec-previa__controles">
            <IcoRec nome="play" size={19} /><span>00:00</span>
            <div className="rec-previa__trilha"><div /></div>
            <span>10:23</span>
            <span className="rec-previa__controles-dir"><IcoRec nome="volume-high" size={19} /><IcoRec nome="subtitle" size={19} /><span>1x</span><IcoRec nome="picture-in-picture-exit" size={19} /><IcoRec nome="full-screen" size={19} /></span>
          </div>
          <div className="rec-previa__fim" />
        </div>
      )}
    </div>
  )
}
// Artefato `viewerUrl` (texto exibido; o botão "Acessar link" e "Copiar URL" ficam estáticos no protótipo)
function urlDe(item) {
  const slug = (item.titulo || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  const url = `https://objetosdigitais.saseducacao.com.br/recursos/interativos/${slug}/index.html?origem=biblioteca&versao=2026&token=9f3c1a7b`
  return url.length > 80 ? `${url.slice(0, 80)}...` : url
}

// Chip do passo "Adicionar a uma matéria" (Série e Disciplina)
function ChipAdd({ rotulo, opcoes, marcados, desabilitado, aberto, onAlternar, onFechar, onMarcar, onLimpar }) {
  useEsc(aberto && !desabilitado, onFechar)
  const raiz = useRef(null)
  useFecharFora(aberto && !desabilitado, onFechar, raiz)
  const texto = marcados.length === 0 ? rotulo : marcados.length === 1 ? marcados[0] : `${marcados[0]} +${marcados.length - 1}`
  if (desabilitado) return <span className="rec-chip rec-chip--desab" aria-disabled="true">{rotulo}<IcoRec nome="arrow-down-01" size={15} /></span>
  return (
    <div className="rec-chip-wrap" ref={raiz}>
      <button type="button" className={`rec-chip rec-chip--add${marcados.length ? ' rec-chip--ativo' : ''}`} aria-expanded={aberto} onClick={onAlternar}>{texto}<IcoRec nome="arrow-down-01" size={15} /></button>
      {aberto && (
        <>
          <div className="rec-menu-filtro rec-menu-filtro--add" role="group" aria-label={rotulo}>
            <div className="rec-menu-filtro__lista rec-menu-filtro__lista--add">
              {opcoes.map((o, i) => {
                if (o.h) return <div key={i} className="rec-menu-filtro__cab">{o.h}</div>
                const nome = o.n || o
                const on = marcados.includes(nome)
                return (
                  <button key={nome} type="button" role="checkbox" aria-checked={on} disabled={!!o.off} className={`rec-menu-filtro__item rec-menu-filtro__item--add${o.off ? ' rec-menu-filtro__item--off' : ''}`} onClick={() => onMarcar(nome)}>
                    <Caixa marcada={on} />{nome}
                  </button>
                )
              })}
            </div>
            <div className="rec-menu-filtro__pe rec-menu-filtro__pe--add"><button type="button" className="rec-link-limpar" onClick={onLimpar}>Limpar</button></div>
          </div>
        </>
      )}
    </div>
  )
}

// Passo 2 do painel: "Adicionar a uma matéria" (artefato `addMateriaVals`). Termina no toast; não cria nada (RI-2410)
function AdicionarMateria({ onVoltar, onConfirmar }) {
  const [serie, setSerie] = useState([])
  const [disc, setDisc] = useState([])
  const [dd, setDd] = useState(null)
  const [carregando, setCarregando] = useState(false)
  const [idx, setIdx] = useState(0)
  const [infoCarregando, setInfoCarregando] = useState(false)
  const [selecionado, setSelecionado] = useState(null)
  const [secoes, setSecoes] = useState({})
  const [secaoAberta, setSecaoAberta] = useState(false)
  const [matAberto, setMatAberto] = useState({})
  const [matHover, setMatHover] = useState(null)
  const timers = useRef([])
  useEsc(secaoAberta, () => setSecaoAberta(false))
  const secaoRef = useRef(null)
  useFecharFora(secaoAberta, () => setSecaoAberta(false), secaoRef)
  useEffect(() => () => timers.current.forEach(clearTimeout), [])
  const espera = (fn, ms) => { timers.current.push(setTimeout(fn, ms)) }
  const marcar = (set) => (nome) => {
    set((cur) => (cur.includes(nome) ? cur.filter((x) => x !== nome) : [...cur, nome]))
    setCarregando(true); setIdx(0); setInfoCarregando(false)
    espera(() => setCarregando(false), 650)
  }
  const semFiltro = serie.length === 0 || disc.length === 0
  const cadernos = semFiltro ? [] : cadernosParaAdicionar(serie[0], disc[0])
  const i = Math.max(0, Math.min(idx, cadernos.length - 1))
  const atual = cadernos[i]
  const irPara = (n) => { setIdx(n); setInfoCarregando(true); setSecaoAberta(false); espera(() => setInfoCarregando(false), 600) }
  const secao = atual ? secoes[atual.id] || '' : ''
  const podeAdicionar = !!(selecionado && secoes[selecionado])
  const matAbertoAtual = atual ? matAberto[atual.id] !== false : true
  const capa = marca.id === 'coc' ? capaCoc : capaPrototipo
  return (
    <>
      <div className="rec-painel__rolagem rec-painel__rolagem--add">
        <button type="button" className="rec-painel__voltar" onClick={onVoltar}><IcoRec nome="arrow-left-02" size={16} />Voltar</button>
        <div className="rec-add__cab">
          <div className="rec-add__titulo">Adicionar a uma matéria</div>
          <div className="rec-add__sub">Você pode adicionar conteúdos da marca apenas em matérias que utilizam cadernos autorais</div>
        </div>
        <div className="rec-add__chips">
          <ChipAdd rotulo="Série" opcoes={SERIES_ADD} marcados={serie} aberto={dd === 'serie'} onAlternar={() => setDd(dd === 'serie' ? null : 'serie')} onFechar={() => setDd(null)} onMarcar={marcar(setSerie)} onLimpar={() => setSerie([])} />
          <ChipAdd rotulo="Disciplina" opcoes={DISCIPLINAS_ADD} marcados={disc} desabilitado={serie.length === 0} aberto={dd === 'disc'} onAlternar={() => setDd(dd === 'disc' ? null : 'disc')} onFechar={() => setDd(null)} onMarcar={marcar(setDisc)} onLimpar={() => setDisc([])} />
        </div>
        <div className="rec-add__corpo">
          {semFiltro && <div className="rec-add__vazio">Selecione uma série e uma disciplina para ver os cadernos.</div>}
          {!semFiltro && carregando && (
            <div className="rec-add__skeletons">{[1, 2, 3].map((k) => <div key={k} className="rec-add__sk"><div className="sk rec-add__sk-ico" /><div><div className="sk rec-add__sk-l1" /><div className="sk rec-add__sk-l2" /></div></div>)}</div>
          )}
          {!semFiltro && !carregando && atual && (
            <div>
              <div className="rec-add__linha">
                <div className="rec-add__rotulo">Selecione o caderno:</div>
                <div className="rec-add__nav">
                  <span>{i + 1}/{cadernos.length}</span>
                  <button type="button" className="rec-nav-btn" aria-label="Caderno anterior" disabled={i <= 0} onClick={() => irPara(i - 1)}><IcoRec nome="arrow-left-02" size={16} /></button>
                  <button type="button" className="rec-nav-btn" aria-label="Próximo caderno" disabled={i >= cadernos.length - 1} onClick={() => irPara(i + 1)}><IcoRec nome="arrow-right-02" size={16} /></button>
                </div>
              </div>
              <div className="rec-add__trilho-wrap">
                <div className="rec-add__trilho" style={{ transform: `translateX(-${i * 322}px)` }}>
                  {cadernos.map((c, k) => {
                    const on = selecionado === c.id
                    return (
                      <button
                        key={c.id}
                        type="button"
                        role="radio"
                        aria-checked={on}
                        tabIndex={k === i ? 0 : -1}
                        className={`rec-add__cad${on ? ' rec-add__cad--on' : ''}${k === i ? '' : ' rec-add__cad--fora'}`}
                        onClick={() => { if (k !== i) irPara(k); setSelecionado(c.id) }}
                      >
                        <span className="rec-add__lombada" />
                        <span className="rec-add__capa"><img src={capa} alt="" /></span>
                        <span className="rec-add__radio"><span /></span>
                        <span className="rec-add__autor" title={`Criado por ${c.autor}`}>{c.ini}</span>
                        <span className="rec-add__cad-txt"><strong>{c.titulo}</strong><span>{c.meta1}</span></span>
                      </button>
                    )
                  })}
                </div>
              </div>
              {infoCarregando && <div className="rec-add__info-sk"><div className="sk" style={{ height: 48 }} /><div className="sk" style={{ height: 14, width: '38%' }} /><div className="sk" style={{ height: 62 }} /><div className="sk" style={{ height: 62 }} /><div className="sk" style={{ height: 62 }} /></div>}
              {!infoCarregando && (
                <div>
                  <div className="rec-add__secao-wrap" ref={secaoRef}>
                    <button type="button" className={`rec-add__secao${secao ? ' rec-add__secao--cheia' : ''}`} aria-expanded={secaoAberta} onClick={() => setSecaoAberta(!secaoAberta)}>
                      <span className="rec-add__secao-txt">
                        {secao && secao.includes(' | ') && <span className="rec-add__secao-livro">{secao.split(' | ').slice(0, -1).join(' — ')}</span>}
                        <span className={secao ? 'rec-add__secao-val' : 'rec-add__secao-ph'}>{secao ? secao.split(' | ').slice(-1)[0] : 'Selecione uma seção'}</span>
                      </span>
                      <IcoRec nome="arrow-down-01" size={16} />
                    </button>
                    {secaoAberta && (
                      <>
                        <div className="rec-add__secoes" role="listbox" aria-label="Seção">
                          <div className="rec-menu-filtro__busca"><div className="rec-campo-busca rec-campo-busca--estatico"><IcoRec nome="search-01" size={16} /><span>Pesquisar</span></div></div>
                          <div className="rec-add__secoes-lista">
                            {SECOES_ADD.map((s) => (
                              <button
                                key={s.caminho}
                                type="button"
                                role="option"
                                aria-selected={secao === s.caminho}
                                className={`rec-add__opcao rec-add__opcao--n${s.nivel}`}
                                style={{ paddingLeft: 16 + (s.nivel - 1) * 18 }}
                                onClick={() => {
                                  const limpar = secao === s.caminho
                                  setSecoes((cur) => { const n = { ...cur }; if (limpar) delete n[atual.id]; else n[atual.id] = s.caminho; return n })
                                  if (!limpar) setSelecionado(atual.id)
                                  setSecaoAberta(false)
                                }}
                              >
                                <span>{s.rotulo}</span>{secao === s.caminho && <IcoRec nome="tick-02" size={17} className="rec-add__tick" />}
                              </button>
                            ))}
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                  <button type="button" className="rec-add__mat-toggle" aria-expanded={matAbertoAtual} onClick={() => setMatAberto((m) => ({ ...m, [atual.id]: !matAbertoAtual }))}>
                    Caderno usado em {atual.materias.length} matérias<IcoRec nome={matAbertoAtual ? 'arrow-up-01' : 'arrow-down-01'} size={16} />
                  </button>
                  {matAbertoAtual && (
                    <div className="rec-add__mats">
                      {atual.materias.map((m, j) => (
                        <div key={j} className="rec-add__mat" onMouseEnter={() => setMatHover(j)} onMouseLeave={() => setMatHover(null)}>
                          <div><strong>{m.nome}</strong><span>{m.sub}</span></div>
                          {matHover === j && <span className="rec-acessar">Acessar →</span>}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
      <div className="rec-painel__pe">
        <button type="button" className="rec-btn-primario" disabled={!podeAdicionar} onClick={() => { if (podeAdicionar) onConfirmar() }}>Adicionar</button>
      </div>
    </>
  )
}

// Painel lateral "Detalhes" (artefato). Passo 1: Mais informações + "Em uso nas matérias"; passo 2: "Adicionar a uma matéria"
export function PainelDetalhes({ item, fechando, onFechar, onAbrirLinha, onAbrirPrevia, onToast }) {
  const [passo, setPasso] = useState(1)
  const [maisInfo, setMaisInfo] = useState(true)
  const [descAberta, setDescAberta] = useState(false)
  const [descDica, setDescDica] = useState(false)
  const [hoverLinha, setHoverLinha] = useState(null)
  const [pagRef, setPagRef] = useState(0)
  const fecharRef = useRef(null)
  useEffect(() => { fecharRef.current?.focus() }, [])
  useEffect(() => {
    const esc = (e) => { if (e.key === 'Escape') onFechar() }
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [onFechar])
  const conteudo = !!item.tipo
  const desc = descricaoDe(item)
  const linhas = linhasEmUso(item)
  const refs = conteudo ? (() => { const c0 = cadernoDoConteudo(item); return [c0, ...CADERNOS_REFERENCIA.filter((c) => c !== c0).slice(0, 2)] })() : []
  return (
    <>
      <div className={`rec-painel-fundo${fechando ? ' rec-painel-fundo--saindo' : ''}`} onClick={onFechar} />
      <div className={`rec-painel${fechando ? ' rec-painel--saindo' : ''}`} role="dialog" aria-modal="true" aria-label="Detalhes">
        <div className="rec-painel__cab">
          <div className="rec-painel__titulo">Detalhes</div>
          <button ref={fecharRef} type="button" className="rec-painel__fechar" aria-label="Fechar" onClick={onFechar}><IcoRec nome="cancel-01" size={18} /></button>
        </div>
        {passo === 2 ? (
          <AdicionarMateria onVoltar={() => setPasso(1)} onConfirmar={() => onToast('Conteúdo adicionado em 1 matéria')} />
        ) : (
          <>
            <div className="rec-painel__rolagem">
              <div className="rec-painel__info">
                <button type="button" className="rec-painel__info-cab" aria-expanded={maisInfo} onClick={() => setMaisInfo(!maisInfo)}>
                  <span>Mais informações</span><IcoRec nome={maisInfo ? 'arrow-up-01' : 'arrow-down-01'} size={18} />
                </button>
                {maisInfo && (
                  <div className="rec-painel__campos">
                    <div>
                      <div className="rec-painel__rotulo">
                        <span>Descrição</span>
                        <span className="rec-painel__ia" tabIndex={0} aria-label="Esta descrição foi criada automaticamente pela plataforma" onMouseEnter={() => setDescDica(true)} onMouseLeave={() => setDescDica(false)} onFocus={() => setDescDica(true)} onBlur={() => setDescDica(false)}>
                          <img src={iconeIa} alt="" />
                          {descDica && <span className="rec-painel__ia-dica" role="tooltip">Esta descrição foi criada automaticamente pela plataforma</span>}
                        </span>
                      </div>
                      <div className="rec-painel__desc">
                        {descAberta ? desc : desc.slice(0, 200)}
                        <button type="button" className="rec-painel__ler" onClick={() => setDescAberta(!descAberta)}>{descAberta ? ' Ver menos' : ' ...Ler tudo'}</button>
                      </div>
                      <div className="rec-painel__sep" />
                    </div>
                    {camposDetalhes(item).map(([r, v]) => (
                      <div key={r}><div className="rec-painel__rotulo"><span>{r}</span></div><div className="rec-painel__valor">{v}</div></div>
                    ))}
                  </div>
                )}
              </div>
              <div className="rec-painel__uso">
                <div className="rec-painel__sep rec-painel__sep--lados" />
                <div className="rec-painel__uso-corpo">
                  {conteudo && (
                    <>
                      <div className="rec-painel__refs-cab">
                        <div className="rec-painel__rotulo-uso">Faz parte dos cadernos:</div>
                        <div className="rec-add__nav">
                          <span>{pagRef + 1} de {refs.length}</span>
                          <button type="button" className="rec-nav-btn" aria-label="Anterior" onClick={() => setPagRef(Math.max(0, pagRef - 1))}><IcoRec nome="arrow-left-02" size={16} /></button>
                          <button type="button" className="rec-nav-btn" aria-label="Próximo" onClick={() => setPagRef(Math.min(1, pagRef + 1))}><IcoRec nome="arrow-right-02" size={16} /></button>
                        </div>
                      </div>
                      <div className="rec-painel__refs">
                        <div className="rec-painel__refs-trilho" style={{ transform: `translateX(${-pagRef * 209}px)` }}>
                          {refs.map((c, i) => (
                            <button key={i} type="button" className="rec-painel__ref" onClick={() => onAbrirPrevia(c)}>
                              <span className="rec-add__lombada" />
                              <span className="rec-painel__ref-capa"><img src={capaPara(`ref:${c.titulo}${i}`)} alt="" /></span>
                              <img className="rec-painel__ref-selo" src={SIMBOLO_MARCA} alt="" title={`Criado por ${NOME_MARCA}`} />
                              <span className="rec-painel__ref-txt"><strong>{c.titulo}</strong><span>{c.meta1}</span><span>{c.meta2}</span></span>
                            </button>
                          ))}
                        </div>
                      </div>
                    </>
                  )}
                  <div className={`rec-painel__rotulo-uso${conteudo ? ' rec-painel__rotulo-uso--conteudo' : ''}`}>{conteudo ? 'Disponível nas matérias:' : 'Em uso nas matérias:'}</div>
                  <div className="rec-painel__linhas">
                    {linhas.map((l, i) => {
                      const props = l.href
                        ? { role: 'link', tabIndex: 0, onClick: () => onAbrirLinha(l.href), onKeyDown: (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAbrirLinha(l.href) } } }
                        : {}
                      return (
                        <div key={i} className={`rec-painel__linha${hoverLinha === i ? ' rec-painel__linha--hover' : ''}`} onMouseEnter={() => setHoverLinha(i)} onMouseLeave={() => setHoverLinha(null)} onFocus={() => setHoverLinha(i)} onBlur={() => setHoverLinha(null)} {...props}>
                          <span className="rec-painel__linha-ico"><IcoRec nome="share-08" size={19} /></span>
                          <span className="rec-painel__linha-txt"><strong>{l.nome}</strong><span>{l.turma}</span><span>{l.meta}</span></span>
                          {hoverLinha === i && <span className="rec-acessar">Acessar →</span>}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </div>
            {conteudo && (
              <div className="rec-painel__pe">
                <button type="button" className="rec-btn-primario" onClick={() => setPasso(2)}><IcoRec nome="add-01" size={18} />Adicionar a uma matéria</button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  )
}

