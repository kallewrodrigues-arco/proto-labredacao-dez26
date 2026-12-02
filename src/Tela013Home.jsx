import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import marca from './marca.js'
import atalhoEstante from './assets/home/atalho-estante.svg'
import atalhoAvaliacoes from './assets/home/atalho-avaliacoes.svg'
import atalhoDiario from './assets/home/atalho-diario.svg'
import atalhoObservatorio from './assets/home/atalho-observatorio.svg'
import atalhoPersonalize from './assets/home/atalho-personalize.svg'
import solucaoEscola from './assets/home/solucao-escola-da-inteligencia.svg'
import solucaoGenio from './assets/home/solucao-genio-das-financas.svg'
import solucaoMaralto from './assets/home/solucao-maralto.svg'
import solucaoNave from './assets/home/solucao-nave-a-vela.svg'
import solucaoPleno from './assets/home/solucao-pleno.svg'
import arcoSimbolo from './assets/home/arco-simbolo.svg'

// Home RI-1809: atalhos e soluções são iguais nas duas marcas; o que muda por marca vem de `marca.home`
const ATALHOS = [
  ['Estante de conteúdo', atalhoEstante],
  ['Avaliações', atalhoAvaliacoes],
  ['Diário de turma', atalhoDiario],
  ['Observatório Enem', atalhoObservatorio],
]

// RI-1812: só as 5 soluções visíveis no Figma, na ordem de "Conteúdo"
const SOLUCOES = [
  ['Escola da Inteligência', 'Socioemocional', solucaoEscola],
  ['Gênio das Finanças', 'Educação Financeira', solucaoGenio],
  ['Maralto', 'Cultura Leitora', solucaoMaralto],
  ['Nave à Vela', 'Educação Maker', solucaoNave],
  ['Pleno', 'Socioemocional', solucaoPleno],
]

// TELA-013 — Home (Home RI-1801 a RI-1813). Figma: Home SAS 6497:257026 · Home COC 6497:257881.
// RI-1808: tudo é estático (sem hover, cursor de clique nem Tab), menos Início, Turmas e Atividades no menu
export default function Tela013Home() {
  const { arteTopo, sugestoes } = marca.home
  return (
    <div className="tela" data-tela="TELA-013" data-estado={marca.id === 'coc' ? 'EST-1802' : 'EST-1801'}>
      <MenuLateral ativo="Início" hub="Início" />
      <BarraSuperior />
      <main className="home">
        <div className="home__coluna">
          <header className="home__topo">
            <img className="home__arte" src={arteTopo.src} alt="" width={arteTopo.largura} height="124" style={{ left: arteTopo.esquerda }} />
            {/* RI-1807: saudação fixa, igual nas duas marcas */}
            <h1 className="home__titulo">Bom dia, Professor(a) 👋</h1>
            <p className="home__subtitulo">Escola Modelo</p>
          </header>

          <div className="home__atalhos">
            {ATALHOS.map(([nome, icone]) => (
              <span key={nome} className="home-atalho">
                <img src={icone} alt="" width="16" height="16" />{nome}
              </span>
            ))}
            <span className="home-atalho home-atalho--personalize">
              Personalize<img src={atalhoPersonalize} alt="" width="16" height="16" />
            </span>
          </div>

          <section className="home__secao">
            <h2 className="home__secao-titulo">Sugestões para você</h2>
            <div className="home__sugestoes">
              {sugestoes.map((s) => (
                <div key={s.titulo} className="home-sugestao">
                  <img className="home-sugestao__imagem" src={s.imagem} alt="" />
                  <div className="home-sugestao__texto">
                    <strong>{s.titulo}</strong>
                    <span>{s.descricao}</span>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="home__secao">
            <div>
              <h2 className="home__secao-titulo">Acesse outras soluções</h2>
              <p className="home__secao-subtitulo">Conheça o portfólio completo da sua escola.</p>
            </div>
            <div className="home__solucoes">
              {SOLUCOES.map(([nome, categoria, icone]) => (
                <div key={nome} className="home-solucao">
                  <span className="home-solucao__texto">
                    <strong>{nome}</strong>
                    <span>{categoria}</span>
                  </span>
                  <img src={icone} alt="" width="44" height="44" />
                </div>
              ))}
            </div>
          </section>

          <footer className="home__rodape">
            <span>Arco Educação 2026 © Todos os direitos reservados.</span>
            <img src={arcoSimbolo} alt="" width="50" height="24" />
          </footer>
        </div>
      </main>
    </div>
  )
}
