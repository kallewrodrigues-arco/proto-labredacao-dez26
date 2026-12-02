import { useEffect, useRef, useState } from 'react'
import { AtalhoTileIcone, Chevron, DisciplinaIcone } from './Icons.jsx'
import marca from '../marca.js'

// Hub de Atividades RI-809 (v2.0, Figma 10486:85656): 7 tiles estáticos de 180×66 (+ "Laboratório de Redação", funcional), sem a
// etiqueta "Novo" (oculta no Figma). "Simulador Sisu" usa o tile padrão (PAD-825).
// Tematização RI-1204/RI-1205: o atalho de avaliações usa o símbolo e o nome da marca
const ATALHOS = [
  ['banco', 'Banco de questões'],
  ['marca', marca.atalhoAvaliacoes],
  ['exercicios', 'Exercícios personalizados'],
  ['eureka', 'Eureka!'],
  ['educacross', 'Educacross'],
  ['pontue', 'Pontue'],
  ['sisu', 'Simulador Sisu'],
]

const DURACAO_MS = 200

// Seta circular à direita (e, depois de rolar, à esquerda) só enquanto sobrar atalho daquele lado; cada clique
// rola uma "página" da faixa em 200 ms (PAD-811)
export default function FaixaAtalhos({ onAbrirLab }) {
  const trilho = useRef(null)
  const animacao = useRef(0)
  const [esquerda, setEsquerda] = useState(false)
  const [direita, setDireita] = useState(false)

  const atualizar = () => {
    const el = trilho.current
    if (!el) return
    setEsquerda(el.scrollLeft > 1)
    setDireita(el.scrollLeft + el.clientWidth < el.scrollWidth - 1)
  }

  useEffect(() => {
    const el = trilho.current
    atualizar()
    const ro = new ResizeObserver(atualizar)
    ro.observe(el)
    el.addEventListener('scroll', atualizar)
    return () => { ro.disconnect(); el.removeEventListener('scroll', atualizar); cancelAnimationFrame(animacao.current) }
  }, [])

  const rolar = (direcao) => {
    const el = trilho.current
    const de = el.scrollLeft
    const alvo = Math.max(0, Math.min(el.scrollWidth - el.clientWidth, de + direcao * el.clientWidth))
    const inicio = performance.now()
    cancelAnimationFrame(animacao.current)
    const passo = (agora) => {
      const t = Math.min(1, (agora - inicio) / DURACAO_MS)
      el.scrollLeft = de + (alvo - de) * t
      if (t < 1) animacao.current = requestAnimationFrame(passo)
    }
    animacao.current = requestAnimationFrame(passo)
  }

  // RI-825: a seta vem antes do tile do Laboratório na ordem do Tab; o tile (o último) só entra no Tab quando está
  // inteiro à vista, isto é, quando não sobra atalho à direita
  return (
    <div className="faixa">
      {esquerda && (
        <div className="faixa__fim faixa__fim--esquerda">
          <button type="button" className="faixa__seta" onClick={() => rolar(-1)} aria-label="Atalhos anteriores">
            <Chevron size={20} dir="left" />
          </button>
        </div>
      )}
      {direita && (
        <div className="faixa__fim faixa__fim--direita">
          <button type="button" className="faixa__seta" onClick={() => rolar(1)} aria-label="Próximos atalhos">
            <Chevron size={20} dir="right" />
          </button>
        </div>
      )}
      <div className="faixa__trilho" ref={trilho}>
        {ATALHOS.map(([icone, nome]) => (
          <span key={nome} className="faixa-atalho">
            <AtalhoTileIcone nome={icone} />
            <span className="faixa-atalho__rotulo" title={nome}>{nome}</span>
          </span>
        ))}
        {/* RI-809 (v2.0): 8º tile, o último, com o ícone da disciplina na cor do Lab (#cc8800). Rodada 2 (C-42): abre o Hub
            de Recursos filtrado no Laboratório de Redação (clique, Enter ou Espaço) */}
        <button type="button" className="faixa-atalho faixa-atalho--funcional" onClick={onAbrirLab} tabIndex={direita ? -1 : 0}>
          <span className="faixa-atalho__quadro faixa-atalho__quadro--lab"><DisciplinaIcone nome="redacao" size={20} /></span>
          <span className="faixa-atalho__rotulo">Laboratório de Redação</span>
        </button>
      </div>
    </div>
  )
}
