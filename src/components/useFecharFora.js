import { useEffect, useRef } from 'react'

// C-62: clicar fora fecha o menu SEM bloquear o clique (nada de camada transparente de tela cheia): o botão, o link ou o campo
// clicado responde na hora, e o menu fecha junto. `pontos` = o que conta como "dentro" (o menu e o botão que o abre): ref,
// elemento ou função que devolve o elemento
export function useFecharFora(aberto, fechar, ...pontos) {
  const guarda = useRef({ fechar, pontos })
  guarda.current = { fechar, pontos }
  useEffect(() => {
    if (!aberto) return undefined
    const fora = (e) => {
      const dentro = guarda.current.pontos.some((p) => {
        const el = typeof p === 'function' ? p() : p && 'current' in p ? p.current : p
        return !!el?.contains?.(e.target)
      })
      if (!dentro) guarda.current.fechar()
    }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [aberto])
}
