import { useEffect, useState } from 'react'
import marca from '../marca.js'

// Proposta RI-410/PAD-405: duração fictícia de 03:20; o play/pause é simulado e anda 1 s por segundo
const DURACAO = 200

const formatar = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

const Svg = ({ children }) => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">{children}</svg>
)
const IconePlay = () => <Svg><path d="M4.5 2.5v11l9-5.5z" /></Svg>
const IconePause = () => <Svg><path d="M3.5 2.5h3v11h-3zM9.5 2.5h3v11h-3z" /></Svg>

// Controles estáticos do player (volume, legenda, configurações, lista, imagem em imagem, tela cheia)
const CONTROLES_ESTATICOS = [
  <Svg key="vol"><path d="M2 6h3l4-3.5v11L5 10H2zM11 5.5a3.5 3.5 0 0 1 0 5M12.5 3.5a6 6 0 0 1 0 9" stroke="currentColor" strokeWidth="1.2" fill="none" /></Svg>,
  <Svg key="cc"><path d="M2 3.5h12v9H2zM6.5 6.5h-1.5v3h1.5M11 6.5H9.5v3H11" stroke="currentColor" strokeWidth="1.2" fill="none" /></Svg>,
  <Svg key="cfg"><circle cx="8" cy="8" r="2" /><path d="M8 1.5l1 2 2.2-.6.6 2.2 2 1-1.4 1.8 1.4 1.8-2 1-.6 2.2-2.2-.6-1 2-1-2-2.2.6-.6-2.2-2-1L3.8 8 2.4 6.2l2-1 .6-2.2 2.200.6z" opacity=".9" fillRule="evenodd" /></Svg>,
  <Svg key="lst"><path d="M2 3.5h12M2 7h8M2 10.5h5" stroke="currentColor" strokeWidth="1.3" fill="none" /><circle cx="11.5" cy="11" r="2" stroke="currentColor" strokeWidth="1.2" fill="none" /></Svg>,
  <Svg key="pip"><path d="M2 3.5h12v9H2z" stroke="currentColor" strokeWidth="1.2" fill="none" /><path d="M8 8h5v3.5H8z" /></Svg>,
  <Svg key="fs"><path d="M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4" stroke="currentColor" strokeWidth="1.3" fill="none" /></Svg>,
]

export default function PlayerVideo() {
  const [tocando, setTocando] = useState(false)
  const [segundos, setSegundos] = useState(0)

  // Trocar de item ou sair da tela desmonta o player e zera (RI-410)
  useEffect(() => {
    if (!tocando) return undefined
    const id = window.setInterval(() => setSegundos((s) => s + 1), 1000)
    return () => window.clearInterval(id)
  }, [tocando])

  // Ao chegar ao fim, volta a pausado em 00:00
  useEffect(() => {
    if (segundos >= DURACAO) { setSegundos(0); setTocando(false) }
  }, [segundos])

  const percentual = (segundos / DURACAO) * 100

  return (
    <div className="prop-video">
      <img className="prop-video__palco" src={marca.videoPalco} alt="" draggable={false} />
      <div className="prop-video__barra">
        <button
          type="button"
          className="prop-video__play"
          onClick={() => setTocando((t) => !t)}
          aria-label={tocando ? 'Pausar' : 'Reproduzir'}
        >
          {tocando ? <IconePause /> : <IconePlay />}
        </button>
        <div className="prop-video__trilha">
          <div className="prop-video__faixa">
            <div
              className="prop-video__progresso"
              role="progressbar"
              aria-label="Progresso do vídeo"
              aria-valuemin={0}
              aria-valuemax={DURACAO}
              aria-valuenow={segundos}
              aria-valuetext={`${formatar(segundos)} de ${formatar(DURACAO)}`}
            >
              <span className="prop-video__preenchido" style={{ width: `${percentual}%` }} />
            </div>
            <span className="prop-video__tempo" style={{ left: `${percentual}%` }}>{formatar(segundos)}</span>
          </div>
          <div className="prop-video__controles">{CONTROLES_ESTATICOS}</div>
        </div>
      </div>
    </div>
  )
}
