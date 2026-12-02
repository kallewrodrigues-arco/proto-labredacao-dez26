import { useState } from 'react'
import { Ico } from './Icons.jsx'
import { SIMBOLO_MARCA, NOME_MARCA, SUBTIPOS, capaPara, favId } from '../lib/recursos.js'

// Ícones do artefato (hgi-icons.css e regras de máscara do recursos-v2), copiados como SVG. Ícone ausente sai como espaço vazio
const ICONES = import.meta.glob('../assets/icons/recursos/*.svg', { eager: true, import: 'default' })
export function IcoRec({ nome, size = 16, className = '' }) {
  const src = ICONES[`../assets/icons/recursos/${nome}.svg`]
  if (!src) return <span className={className} style={{ display: 'inline-block', width: size, height: size, flex: `0 0 ${size}px` }} aria-hidden="true" />
  return <Ico src={src} size={size} className={className} />
}

export const Estrela = ({ cheia }) => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill={cheia ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.13 6.38 20.1l1.07-6.27L2.9 9.4l6.3-.9z" />
  </svg>
)

// Ações do card (estrela e "…"); `ctx` traz favoritos e menus da tela
function AcoesCard({ item, ctx, chave, compacto = false }) {
  const fav = ctx.ehFavorito(item)
  const menuAberto = ctx.menu?.chave === chave
  return (
    <div className="rec-acoes" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
      <button
        type="button"
        className={`rec-estrela${fav ? ' rec-estrela--cheia' : ''}${ctx.menuFav?.chave === chave ? ' rec-estrela--menu' : ''}`}
        aria-label={fav ? 'Remover favorito' : 'Favoritar'}
        title={fav ? 'Remover favorito' : 'Favoritar'}
        onClick={(e) => ctx.alternarFavorito(item, chave, e.currentTarget)}
      >
        <Estrela cheia={fav} />
      </button>
      <button
        type="button"
        className={`rec-mais${menuAberto ? ' rec-mais--aberto' : ''}${compacto ? ' rec-mais--compacto' : ''}`}
        aria-label="Mais ações"
        aria-expanded={menuAberto}
        onClick={(e) => ctx.abrirMenu(item, chave, e.currentTarget)}
      >
        <IcoRec nome="more-horizontal" size={20} />
      </button>
    </div>
  )
}

// Selo da marca com o tooltip "Criado por {marca}" (estático)
function SeloMarca() {
  const [dica, setDica] = useState(null)
  return (
    <span
      className="rec-selo"
      onMouseEnter={(e) => { const r = e.currentTarget.getBoundingClientRect(); setDica({ x: r.left, y: r.bottom + 7 }) }}
      onMouseLeave={() => setDica(null)}
    >
      <img className="rec-selo__img" src={SIMBOLO_MARCA} alt="" />
      <span className="rec-selo__nome">{NOME_MARCA}</span>
      {dica && <span className="rec-dica-fixa" style={{ left: dica.x, top: dica.y }}>Criado por {NOME_MARCA}</span>}
    </span>
  )
}

// Topo do card: capa (caderno) ou ícone do subtipo (conteúdo)
function TopoCard({ item, chave, altura = 53 }) {
  if (!item.tipo) return <div className="rec-card__topo" style={{ height: altura }}><img src={capaPara(chave)} alt="" draggable={false} /></div>
  const sub = SUBTIPOS[item.tipo] || {}
  return (
    <div className="rec-card__topo rec-card__topo--tipo" style={{ height: altura }}>
      <span className="rec-card__subtipo" style={{ backgroundColor: sub.bg || '#F5F7FA', backgroundImage: `url(${sub.icone})` }} />
      <span className="rec-card__tipo">{item.tipo}</span>
    </div>
  )
}

// Card da grade (Acessados, Meus cadernos, Resultados). Clique ou Enter/Espaço abre a pré-visualização
export function CardRecurso({ item, chave, ctx }) {
  const abrir = () => ctx.abrirPrevia(item)
  return (
    <div
      className={`rec-card${item.tipo ? ' rec-card--conteudo' : ''}`}
      role="button"
      tabIndex={0}
      aria-label={item.titulo}
      onClick={abrir}
      onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir() } }}
    >
      <TopoCard item={item} chave={chave} />
      <div className="rec-card__corpo">
        <div className="rec-card__titulo">{item.titulo}</div>
        <div className="rec-card__meta rec-card__meta--1">{item.meta1}</div>
        <div className="rec-card__meta">{item.meta2}</div>
      </div>
      <div className="rec-card__rodape">
        <SeloMarca />
        <AcoesCard item={item} ctx={ctx} chave={chave} />
      </div>
    </div>
  )
}

// Card compacto do carrossel de Favoritos
export function CardFavorito({ item, chave, ctx }) {
  const abrir = () => ctx.abrirPrevia(item)
  return (
    <div className="rec-fav__slot">
      <div
        className="rec-fav"
        role="button"
        tabIndex={0}
        aria-label={item.titulo}
        onClick={abrir}
        onKeyDown={(e) => { if (e.target !== e.currentTarget) return; if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); abrir() } }}
      >
        {item.tipo ? (
          <span className="rec-fav__icone" style={{ backgroundColor: (SUBTIPOS[item.tipo] || {}).bg, backgroundImage: `url(${(SUBTIPOS[item.tipo] || {}).icone})` }}>
            <img className="rec-fav__selo rec-fav__selo--icone" src={SIMBOLO_MARCA} alt={NOME_MARCA} title={`Criado por ${NOME_MARCA}`} />
          </span>
        ) : (
          <span className="rec-fav__capa">
            <img src={capaPara(chave)} alt="" draggable={false} />
            <img className="rec-fav__selo" src={SIMBOLO_MARCA} alt={NOME_MARCA} title={`Criado por ${NOME_MARCA}`} />
          </span>
        )}
        <span className="rec-fav__texto">
          {item.tipo && <span className="rec-fav__meta">{item.tipo}</span>}
          <span className="rec-fav__titulo">{item.titulo}</span>
          {!item.tipo && <span className="rec-fav__meta">{item.meta1}</span>}
        </span>
        <AcoesCard item={item} ctx={ctx} chave={chave} compacto />
      </div>
    </div>
  )
}

export const chaveDe = (prefixo, item) => `${prefixo}:${favId(item)}`
