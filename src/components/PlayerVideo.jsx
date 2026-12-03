import { useState } from 'react'
import marca from '../marca.js'

const TITULO = 'Material de apoio'
// Link do Vimeo (https://vimeo.com/{id}) ou do player; devolve só o id numérico
const idDoVimeo = (url) => (/vimeo\.com\/(?:video\/)?(\d+)/.exec(url) ?? [])[1] ?? null

// Rodada 2 RI-410 (C-58): o player simulado saiu. `origem` é o vídeo da atividade; sem ele vale o padrão da marca. Link do
// Vimeo toca no player incorporado; qualquer outro valor é um arquivo local (`<video controls>`). Trocar de item ou sair da
// tela desmonta o player e o vídeo para
export default function PlayerVideo({ origem }) {
  const [falhou, setFalhou] = useState(false)
  const fonte = origem || marca.videoApoio
  const vimeo = idDoVimeo(fonte)

  if (vimeo) {
    return (
      <div className="prop-video">
        <iframe
          className="prop-video__vimeo"
          src={`https://player.vimeo.com/video/${vimeo}`}
          title={TITULO}
          allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
          allowFullScreen
          referrerPolicy="strict-origin-when-cross-origin"
        />
      </div>
    )
  }

  return (
    <div className="prop-video prop-video--arquivo">
      {falhou ? (
        <p className="prop-video__erro" role="alert">Não foi possível carregar o vídeo. Confira a conexão e abra o item de novo.</p>
      ) : (
        <video className="prop-video__arquivo" src={fonte} title={TITULO} controls playsInline preload="metadata" onError={() => setFalhou(true)} />
      )}
    </div>
  )
}
