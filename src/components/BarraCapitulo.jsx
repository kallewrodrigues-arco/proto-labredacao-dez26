import { ArrowLeft } from './Icons.jsx'

// Seção RI-304/PAD-313: barra fina de 56 px com a seta de voltar (44×44) e o nome (estático); `children` são as
// ações à direita (Proposta RI-403)
export default function BarraCapitulo({ nome, onVoltar, children }) {
  return (
    <header className="capitulo-barra">
      <button type="button" className="capitulo-barra__voltar" onClick={onVoltar} aria-label="Voltar">
        <ArrowLeft />
      </button>
      <span className="capitulo-barra__nome">{nome}</span>
      {children}
    </header>
  )
}
