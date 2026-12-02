import CardAtividade from './CardAtividade.jsx'
import { AdicionarConteudo } from './BarraFiltrosCapitulo.jsx'
import { SetaL } from './Icons.jsx'
import { abreProposta } from '../lib/atividade.js'

// RI-2304: título do grupo (seta em "L" + nome) e "Adicionar conteúdo" estático. O id serve ao índice lateral (RI-2301)
function Grupo({ indice, titulo, destacado, children }) {
  return (
    <section className={`capitulo-grupo cap2-grupo${destacado ? ' cap2-grupo--destaque' : ''}`} id={`cap-g-${indice}`} aria-label={titulo ?? undefined}>
      {titulo && (
        <div className="capitulo-grupo__cabecalho">
          <h2 className="capitulo-grupo__titulo"><SetaL />{titulo}</h2>
          <AdicionarConteudo />
        </div>
      )}
      <div className="capitulo-lista">{children}</div>
    </section>
  )
}

// RI-2303 a RI-2306: `exclusivos` (itens do caderno só para o professor) vêm antes de tudo; depois os grupos por eixo (Lab) ou
// o grupo único. Só a proposta de redação abre a TELA-005 e usa o menu de ações; `destaque` é o id do card a pintar
export default function ListaAtividades({
  exclusivos, grupos, disciplina, tipoDe, tileDe, vigenciaDe, onAlternarVisibilidade, hrefDe, onAbrir, onAcao,
  menuAberto, onMenu, destaque = null, grupoDestacado = null,
}) {
  return (
    <div className="capitulo-grupos cap2-grupos">
      {exclusivos.length > 0 && (
        <section className="capitulo-grupo cap2-grupo" aria-label="Exclusivos do professor">
          <div className="capitulo-lista">
            {exclusivos.map((e) => (
              <CardAtividade key={e.id} atividade={e} tipo={e.tipo} disciplina={disciplina} visivel exclusivo />
            ))}
          </div>
        </section>
      )}
      {grupos.map((g, i) => (
        <Grupo key={g.eixo ?? 'lista'} indice={i} titulo={g.eixo} destacado={grupoDestacado === i}>
          {g.cards.map(({ atividade, visivel }) => (
            <CardAtividade
              key={atividade.id}
              atividade={atividade}
              tipo={tipoDe(atividade)}
              tile={tileDe(atividade)}
              disciplina={disciplina}
              visivel={visivel}
              vigencia={vigenciaDe(atividade)}
              onAlternarVisibilidade={() => onAlternarVisibilidade(atividade.id)}
              href={abreProposta(atividade) ? hrefDe(atividade) : undefined}
              onAbrir={abreProposta(atividade) ? () => onAbrir(atividade) : undefined}
              onAcao={abreProposta(atividade) ? (id) => onAcao(id, atividade) : undefined}
              destacado={destaque === atividade.id}
              menuAberto={menuAberto === atividade.id}
              onMenu={(abrir) => onMenu(abrir ? atividade.id : null)}
            />
          ))}
        </Grupo>
      ))}
    </div>
  )
}
