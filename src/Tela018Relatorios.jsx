import { MenuLateral, BarraSuperior } from './components/Shell.jsx'
import { Chart } from './components/Icons.jsx'

// TELA-018 · Relatórios (rodada 2, C-61): a área não existe no protótipo; o menu lateral abre só este aviso
export default function Tela018Relatorios() {
  return (
    <div className="tela" data-tela="TELA-018">
      <MenuLateral ativo="Relatórios" hub="Relatórios" />
      <BarraSuperior />
      <main className="conteudo em-construcao">
        <div className="em-construcao__caixa" role="status">
          <span className="em-construcao__icone" aria-hidden="true"><Chart /></span>
          <h1 className="em-construcao__titulo">Relatórios em construção</h1>
          <p className="em-construcao__texto">Esta área ainda não está disponível.</p>
        </div>
      </main>
    </div>
  )
}
