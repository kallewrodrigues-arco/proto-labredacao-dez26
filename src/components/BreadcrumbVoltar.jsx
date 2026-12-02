import { ArrowLeft } from './Icons.jsx'

// Ajustes de interação RI-1914/PAD-1907: seta de voltar à esquerda do breadcrumb (TELAs 002, 003 e 006), o mesmo botão
// da TELA-004 (`capitulo-barra__voltar`). Leva ao nível anterior do breadcrumb e conta como "voltar" para a rolagem (RI-1916)
export default function BreadcrumbVoltar({ onVoltar, children }) {
  return (
    <div className="breadcrumb-voltar">
      <button type="button" className="capitulo-barra__voltar" onClick={onVoltar} aria-label="Voltar">
        <ArrowLeft />
      </button>
      {children}
    </div>
  )
}
