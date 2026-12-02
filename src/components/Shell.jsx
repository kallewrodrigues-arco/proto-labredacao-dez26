import { Bell, Calendar, Help, Chevron, Home, Group, Tasks, Chart, Clip, SidebarHide, Logo } from './Icons.jsx'

const ITENS = [
  ['Início', Home], ['Turmas', Group], ['Atividades', Tasks],
  ['Relatórios', Chart], ['Recursos', Clip],
]

// Rodada 2 RI-2601: Início, Turmas, Atividades e Recursos navegam; Relatórios é estático (mãozinha e hover, fora do Tab,
// sem destino)
const DESTINOS = { Início: '#/', Turmas: '#/turmas', Atividades: '#/atividades', Recursos: '#/recursos' }

// Gestão RI-503/PAD-514: `ativo` é o item destacado ("Turmas" nas TELAs 001 a 003; "Atividades" nas TELAs 006 e 009)
// RI-804/RI-1803: `hub` é o item da própria tela ("Turmas" na TELA-001, "Atividades" na TELA-009, "Início" na TELA-013);
// clicar nele não faz nada
export function MenuLateral({ ativo = 'Turmas', hub = null }) {
  return (
    <aside className="menu">
      <div className="menu__logo"><Logo /><span className="menu__ocultar"><SidebarHide /></span></div>
      <nav>
        {ITENS.map(([nome, Icone]) => {
          const classe = `menu__item${nome === ativo ? ' menu__item--ativo' : ''}`
          if (!DESTINOS[nome]) return <div key={nome} className={classe}><Icone /> {nome}</div>
          return (
            <button
              key={nome}
              type="button"
              className={`${classe} menu__item--funcional`}
              aria-current={nome === ativo ? 'page' : undefined}
              onClick={() => { if (nome !== hub) window.location.hash = DESTINOS[nome] }}
            >
              <Icone /> {nome}
            </button>
          )
        })}
      </nav>
    </aside>
  )
}

export function BarraSuperior() {
  return (
    <header className="topo">
      <span className="topo__icone"><Bell /></span>
      <span className="topo__icone"><Calendar /></span>
      <span className="topo__icone"><Help /></span>
      <span className="topo__avatar"><span className="avatar">A</span><Chevron /></span>
    </header>
  )
}
