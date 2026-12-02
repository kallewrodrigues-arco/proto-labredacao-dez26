// Rodada 2 RI-2305 (Capitulo.dc.html): quadrado de 40 px com o ícone do tipo do conteúdo. Traços e cores do artefato
const TRACOS = {
  video: <><circle cx="12" cy="12" r="9" /><polygon points="10 8.5 16 12 10 15.5 10 8.5" /></>,
  ex: <><line x1="4" y1="7" x2="16" y2="7" /><line x1="4" y1="12" x2="12" y2="12" /><line x1="4" y1="17" x2="9" y2="17" /><path d="M14 19l1-3 5-5 2 2-5 5-3 1z" /></>,
  art: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><polyline points="14 3 14 8 19 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></>,
  red: <><path d="M13 3H6.5A2.5 2.5 0 0 0 4 5.5v13A2.5 2.5 0 0 0 6.5 21h7" /><path d="M13 3l4 4" /><line x1="8" y1="13" x2="12" y2="13" /><line x1="8" y1="17" x2="11" y2="17" /><path d="M18.5 9.5a1.5 1.5 0 0 1 1.5 1.5v8l-1.5 2-1.5-2v-8a1.5 1.5 0 0 1 1.5-1.5z" /></>,
  livro: <><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" /><polyline points="14 3 14 8 19 8" /><line x1="8" y1="13" x2="16" y2="13" /><line x1="8" y1="17" x2="13" y2="17" /></>,
}

export default function TileConteudo({ tipo }) {
  return (
    <span className={`cap2-tile cap2-tile--${tipo}`} aria-hidden="true">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{TRACOS[tipo]}</svg>
    </span>
  )
}

export function Cadeado({ size = 18 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="5" y="11" width="14" height="9" rx="2.5" /><path d="M8 11V8a4 4 0 0 1 8 0v3" /><line x1="12" y1="15" x2="12" y2="16.5" />
    </svg>
  )
}
