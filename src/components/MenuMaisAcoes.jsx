import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Dots, DashboardSquare, ComputerFile, Upload, Checklist } from './Icons.jsx'
import { acoesDaBarra } from '../lib/atividade.js'

const ICONES_ITEM = {
  aplicar: <ComputerFile size={16} />,
  enviar: <Upload size={16} />,
  corrigir: <Checklist size={16} />,
  gerenciar: <DashboardSquare />,
}

// Proposta RI-412/RI-418/RI-415 + Ajustes gerais RI-1033: botão de ícone com menu logo abaixo, alinhado à direita.
// Clicar de novo, clicar fora ou Esc fecham (Esc devolve o foco ao botão); ↑ ↓ andam só pelas opções habilitadas.
// Só um menu aberto por vez: quem controla `aberto` é o pai. `fixo` posiciona o menu na janela (para não ser cortado
// pela tabela da TELA-002); sem espaço abaixo, ele abre acima do botão. `dica` mostra o rótulo abaixo do botão.
export function MenuBotao({ classe, rotulo, icone, aberto, onAlternar, onFechar, botaoClasse = 'prop-menu-barra__botao', fixo = false, dica = true, children }) {
  const raiz = useRef(null)
  const botao = useRef(null)
  const menu = useRef(null)
  const [posicao, setPosicao] = useState(null)

  const opcoes = () => [...(raiz.current?.querySelectorAll('[role="menuitem"]:not(:disabled)') ?? [])]

  useEffect(() => {
    if (!aberto) return undefined
    opcoes()[0]?.focus()
    const fora = (e) => { if (!raiz.current?.contains(e.target)) onFechar() }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto]) // eslint-disable-line react-hooks/exhaustive-deps

  useLayoutEffect(() => {
    if (!aberto || !fixo) return undefined
    const posicionar = () => {
      const r = botao.current.getBoundingClientRect()
      const altura = menu.current?.offsetHeight ?? 0
      const cabeAbaixo = r.bottom + 4 + altura <= window.innerHeight
      setPosicao({ top: cabeAbaixo ? r.bottom + 4 : Math.max(8, r.top - 4 - altura), right: window.innerWidth - r.right })
    }
    posicionar()
    window.addEventListener('scroll', posicionar, true)
    window.addEventListener('resize', posicionar)
    return () => {
      window.removeEventListener('scroll', posicionar, true)
      window.removeEventListener('resize', posicionar)
    }
  }, [aberto, fixo])

  const aoTeclar = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); onFechar(); botao.current?.focus(); return }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return
    e.preventDefault()
    const lista = opcoes()
    if (lista.length === 0) return
    const atual = lista.indexOf(document.activeElement)
    const passo = e.key === 'ArrowDown' ? 1 : -1
    lista[(atual + passo + lista.length) % lista.length].focus()
  }

  // Escolher uma opção fecha o menu e devolve o foco ao botão
  const fechar = () => { onFechar(); botao.current?.focus() }

  const estiloMenu = fixo ? { position: 'fixed', top: posicao?.top ?? -9999, right: posicao?.right ?? 0 } : undefined

  return (
    <div className={classe} ref={raiz} onKeyDown={aberto ? aoTeclar : undefined} data-menu>
      <button
        type="button"
        ref={botao}
        className={botaoClasse}
        aria-label={rotulo}
        aria-haspopup="menu"
        aria-expanded={aberto}
        onClick={onAlternar}
      >
        {icone}
        {dica && !aberto && <span className="dica dica--abaixo" role="tooltip">{rotulo}</span>}
      </button>
      {aberto && <div className={`${classe}__menu`} role="menu" ref={menu} style={estiloMenu}>{children(fechar)}</div>}
    </div>
  )
}

// Ajustes gerais EST-1001/RI-1033: o único menu "Mais ações" (TELA-002, TELA-004 e TELA-005). Itens e habilitação vêm
// do status da atividade (`acoesDaBarra`); `onEscolher(id)` recebe 'aplicar', 'enviar', 'corrigir' ou 'gerenciar'
export default function MenuMaisAcoes({ atividade, aberto, onAlternar, onFechar, onEscolher, botaoClasse, fixo, dica, rotulo = 'Mais ações' }) {
  const { itens } = acoesDaBarra(atividade)
  return (
    <MenuBotao
      classe="prop-mais"
      rotulo={rotulo}
      icone={<Dots />}
      aberto={aberto}
      onAlternar={onAlternar}
      onFechar={onFechar}
      botaoClasse={botaoClasse}
      fixo={fixo}
      dica={dica}
    >
      {(fechar) => itens.map((item, i) => (
        item.divisor
          ? <hr key={`d${i}`} className="prop-mais__divisor" />
          : (
            <button
              key={item.id}
              type="button"
              role="menuitem"
              className="prop-mais__item"
              disabled={!item.habilitado}
              onClick={() => { fechar(); onEscolher(item.id) }}
            >
              {ICONES_ITEM[item.icone]}
              <span className="prop-mais__texto">{item.rotulo}</span>
              {item.badge && <span className="prop-mais__badge" aria-label={`${item.badge} para corrigir`}>{item.badge}</span>}
            </button>
          )
      ))}
    </MenuBotao>
  )
}
