import { Chevron, Chalkboard, Student, PdfFile, PlayVideo } from './Icons.jsx'

// Rodada 2 RI-2309 (doc 13 C-25, C-26): tag de status da atividade, sempre no topo; pílula sem ícone, estática
function TagStatus({ status }) {
  return <span className={`prop-tag prop-tag--${status.cor}`}>{status.rotulo}</span>
}

const ICONES_FILHO = { proposta: PdfFile, apoio: PlayVideo }
// Materiais reais RI-1302: professor e capelo nos grupos; PDF ou vídeo nos itens
const ICONES_GRUPO = { professor: () => <Chalkboard />, estudante: () => <Student size={20} /> }
const iconeDoFilho = (f) => (f.tipo === 'pdf' ? PdfFile : f.tipo === 'video' ? PlayVideo : ICONES_FILHO[f.id])

// Proposta RI-405/RI-406: itens pelas tags do card; destaque sempre no item exibido (PAD-411)
// Materiais reais RI-1305: `grupoAberto` é o id do único grupo aberto (ou `null`); `onAlternarGrupo(id)` abre um e fecha o
// outro, ou fecha o aberto. O cabeçalho do grupo do item ativo fica azul mesmo fechado (RI-406)
export default function SidebarProposta({ status, itens, selecionado, onSelecionar, grupoAberto, onAlternarGrupo }) {
  return (
    <aside className="prop-sidebar">
      <TagStatus status={status} />
      <nav className="prop-menu" aria-label="Materiais">
        {itens.map((item) => {
          if (!item.filhos) {
            const ativo = selecionado === item.id
            return (
              <button
                key={item.id}
                type="button"
                className={`prop-item${ativo ? ' prop-item--ativo' : ''}`}
                aria-current={ativo ? 'true' : undefined}
                onClick={() => onSelecionar(item.id)}
              >
                <span className="prop-item__icone"><Chalkboard /></span>
                <span className="prop-item__titulo">{item.rotulo}</span>
              </button>
            )
          }
          const filhoAtivo = item.filhos.some((f) => f.id === selecionado)
          const aberto = grupoAberto === item.id
          const IconeGrupo = ICONES_GRUPO[item.id]
          return (
            <div key={item.id} className="prop-grupo">
              <button
                type="button"
                className={`prop-grupo__cabecalho${filhoAtivo ? ' prop-grupo__cabecalho--ativo' : ''}`}
                aria-expanded={aberto}
                aria-controls={`prop-grupo-${item.id}`}
                onClick={() => onAlternarGrupo(item.id)}
              >
                <span className="prop-item__icone"><IconeGrupo /></span>
                <span className="prop-item__titulo">{item.rotulo}</span>
                <Chevron size={20} dir={aberto ? 'up' : 'down'} />
              </button>
              {aberto && (
                <div className="prop-grupo__filhos" id={`prop-grupo-${item.id}`}>
                  {item.filhos.map((f) => {
                    const Icone = iconeDoFilho(f)
                    const ativo = selecionado === f.id
                    return (
                      <button
                        key={f.id}
                        type="button"
                        className={`prop-subitem${ativo ? ' prop-item--ativo' : ''}`}
                        aria-current={ativo ? 'true' : undefined}
                        onClick={() => onSelecionar(f.id)}
                      >
                        <span className="prop-item__icone prop-item__icone--sub"><Icone /></span>
                        <span className="prop-item__titulo">{f.rotulo}</span>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </nav>
    </aside>
  )
}
