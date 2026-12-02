import { useMemo, useRef, useState } from 'react'
import BarraCapitulo from './components/BarraCapitulo.jsx'
import OpcaoRadio from './components/OpcaoRadio.jsx'
import Toggle from './components/Toggle.jsx'
import DrawerTurmas from './components/DrawerTurmas.jsx'
import CamposPeriodo from './components/CamposPeriodo.jsx'
import { CfgIcone, EditarIcone } from './components/Icons.jsx'
import { buscarAtividade } from './lib/atividade.js'
import { turmasEscolhidas, rotuloChip, PERIODO_VAZIO, validarPeriodo, periodoDe, ORDEM_CAMPOS } from './lib/aplicar.js'
import { registrarAplicacao } from './lib/aplicacoes.js'
import data from './mock-data.json'

// Configurar aplicação RI-602/RI-605: cabeçalho de cada cartão (ícone em caixa de 44 px, título e descrição)
function CabecalhoCartao({ icone, titulo, descricao, acao }) {
  return (
    <header className="apl-cartao__cabecalho">
      <span className="apl-cartao__icone"><CfgIcone nome={icone} /></span>
      <div className="apl-cartao__titulo">
        <h2>{titulo}</h2>
        <p>{descricao}</p>
      </div>
      {acao}
    </header>
  )
}

// Configurar aplicação RI-601: tela imersiva (sem menu lateral) aberta pelos "Agendar" das TELAs 004, 005 e 006
export default function Tela007Aplicar({ turmaId, disciplinaId, cadernoNome, capituloNome, atividadeNome, onVoltar, onSalvo }) {
  const turma = data.turmas.find((t) => t.id === turmaId)
  const disciplina = data.disciplinas.find((d) => d.id === disciplinaId)
  const atividade = useMemo(
    () => (turma && disciplina ? buscarAtividade(turma, disciplina, cadernoNome, capituloNome, atividadeNome) : null),
    [turma, disciplina, cadernoNome, capituloNome, atividadeNome],
  )
  // RI-610: "Adicionar agendamento na agenda" vem marcada; a escolha só é guardada (PAD-606)
  const [agenda, setAgenda] = useState('adicionar')
  // RI-605/RI-606: a turma atual vem escolhida; o drawer adiciona outras. "Concluir" aplica, o resto descarta.
  const [turmasIds, setTurmasIds] = useState([turmaId])
  const [drawerAberto, setDrawerAberto] = useState(false)
  // RI-607/RI-608: conjunto único de campos; com o prazo por turma ligado, um conjunto por turma (nasce da cópia do único)
  const [periodo, setPeriodo] = useState(PERIODO_VAZIO)
  const [prazoPorTurma, setPrazoPorTurma] = useState(false)
  const [porTurma, setPorTurma] = useState(null)
  const [seletor, setSeletor] = useState(null) // um seletor (calendário ou horários) aberto por vez
  // RI-609: erros por conjunto de campos ('unico' ou o id da turma), todos de uma vez; somem quando o campo é editado
  const [erros, setErros] = useState({})
  const botaoEditar = useRef(null)
  const alterar = (conjunto, atual, novo, aplicar) => {
    aplicar(novo)
    const e = erros[conjunto]
    if (!e) return
    const restantes = Object.fromEntries(Object.entries(e).filter(([campo]) => atual[campo] === novo[campo]))
    setErros((todos) => ({ ...todos, [conjunto]: restantes }))
  }
  const ligarPrazo = (ligar) => {
    if (ligar && porTurma === null) setPorTurma(Object.fromEntries(turmasIds.map((id) => [id, { ...periodo }]))) // primeira vez: cópia do único
    setSeletor(null)
    setPrazoPorTurma(ligar)
  }
  const concluirSelecao = (ids) => {
    setTurmasIds(ids)
    // turmas removidas perdem o bloco; turmas novas começam vazias (RI-607)
    setPorTurma((m) => (m ? Object.fromEntries(ids.map((id) => [id, m[id] ?? { ...PERIODO_VAZIO }])) : m))
  }
  const fecharDrawer = () => { setDrawerAberto(false); window.setTimeout(() => botaoEditar.current?.focus(), 0) }
  if (!atividade) return null // RI-601: rota inválida não prevista (PAD-615)

  // RI-609/RI-613/RI-614: valida; com erros fica na tela e foca o primeiro campo com erro; sem erros registra e volta
  const salvar = () => {
    const escolhidas = turmasEscolhidas(turmasIds)
    const conjuntos = prazoPorTurma
      ? escolhidas.map((t) => ({ id: t.id, prefixo: `turma-${t.id}`, valor: porTurma?.[t.id] ?? PERIODO_VAZIO }))
      : [{ id: 'unico', prefixo: 'unico', valor: periodo }]
    const todosErros = {}
    for (const c of conjuntos) {
      const e = validarPeriodo(c.valor)
      if (Object.keys(e).length) todosErros[c.id] = e
    }
    setErros(todosErros)
    const primeiro = conjuntos.flatMap((c) => ORDEM_CAMPOS.filter((campo) => todosErros[c.id]?.[campo]).map((campo) => `${c.prefixo}-${campo}`))[0]
    if (primeiro) {
      window.setTimeout(() => {
        const el = document.getElementById(primeiro)
        el?.focus()
        el?.scrollIntoView({ block: 'center', behavior: 'smooth' })
      }, 0)
      return
    }
    for (const t of escolhidas) {
      const { inicio, fim } = periodoDe(prazoPorTurma ? porTurma[t.id] : periodo)
      registrarAplicacao({ turmaId: t.id, disciplinaId, ordem: atividade.ordem, inicio, fim, agenda })
    }
    onSalvo(escolhidas.length)
  }

  return (
    <div className="tela-aplicar" data-tela="TELA-007">
      <BarraCapitulo nome="Configurar agendamento" onVoltar={onVoltar} />
      {/* Ajustes agendamento RI-1503 */}
      <section className="apl-subnav">
        <div className="apl-coluna">
          <h1 title={atividade.nome}>{atividade.nome}</h1>
          <p>Laboratório de redação • Redação ENEM</p>
        </div>
      </section>

      <main className="apl-main">
        <div className="apl-coluna apl-coluna--cartoes">
          {/* Ajustes agendamento RI-1504: cartão fixo de tipo — só cabeçalho, estático; o tipo guardado continua "impressa" */}
          <section className="apl-cartao">
            <CabecalhoCartao icone="tipo" titulo="Aplicação impressa (com material de apoio online)" descricao="Realização da atividade com cartões-resposta + consulta do material de apoio na plataforma" />
          </section>

          <section className="apl-cartao">
            <CabecalhoCartao
              icone="turmas"
              titulo="Turma e período"
              descricao="Defina a(s) turma(s), estudantes e o período de agendamento."
              acao={<button type="button" className="apl-botao-contorno apl-botao-contorno--ativo" ref={botaoEditar} onClick={() => setDrawerAberto(true)}><EditarIcone size={20} />Editar turma</button>}
            />
            <div className="apl-chips">
              {turmasEscolhidas(turmasIds).map((t) => <span key={t.id} className="apl-chip">{rotuloChip(t)}</span>)}
            </div>
            <div className="apl-prazo">
              <div>
                <h3>Definir prazo por turma</h3>
                <p>Cada turma terá seu período de agendamento (data/horário de início/término).</p>
              </div>
              <Toggle ligado={prazoPorTurma} onChange={ligarPrazo} rotulo="Definir prazo por turma" />
            </div>
            {prazoPorTurma ? (
              <div className="apl-blocos">
                {turmasEscolhidas(turmasIds).map((t) => (
                  <div key={t.id} className="apl-bloco">
                    <h3>{t.nome}</h3>
                    <CamposPeriodo
                      prefixo={`turma-${t.id}`}
                      valor={porTurma?.[t.id] ?? PERIODO_VAZIO}
                      erros={erros[t.id]}
                      onChange={(v) => alterar(t.id, porTurma?.[t.id] ?? PERIODO_VAZIO, v, (n) => setPorTurma((m) => ({ ...m, [t.id]: n })))}
                      seletor={seletor}
                      setSeletor={setSeletor}
                    />
                  </div>
                ))}
              </div>
            ) : (
              <CamposPeriodo prefixo="unico" valor={periodo} erros={erros.unico} onChange={(v) => alterar('unico', periodo, v, setPeriodo)} seletor={seletor} setSeletor={setSeletor} />
            )}
          </section>

          <section className="apl-cartao">
            <CabecalhoCartao icone="agenda" titulo="Exibição na agenda para estudantes" descricao="Defina se o agendamento será exibido na agenda dos estudantes" />
            <div className="apl-opcoes apl-opcoes--40" role="radiogroup" aria-label="Exibição na agenda para estudantes">
              <OpcaoRadio nome="agenda" valor="adicionar" titulo="Adicionar agendamento na agenda" descricao="Estudantes conseguem visualizar o agendamento na data definida" marcada={agenda === 'adicionar'} onSelecionar={setAgenda} />
              <OpcaoRadio nome="agenda" valor="nao" titulo="Não adicionar na agenda" descricao="Estudantes não conseguem visualizar o agendamento na agenda" marcada={agenda === 'nao'} onSelecionar={setAgenda} />
            </div>
          </section>

          {/* Ajustes agendamento RI-1506/PAD-1505: cartão fixo de liberação — só cabeçalho, estático, nada é guardado */}
          <section className="apl-cartao">
            <CabecalhoCartao icone="resultado" titulo="Liberação de resultado após a correção completa" descricao="Os estudantes poderão ver as notas quando o professor corretor concluir as correções." />
          </section>
        </div>
      </main>

      {drawerAberto && (
        <DrawerTurmas
          turmaAtualId={turmaId}
          selecionadas={turmasIds}
          onConcluir={(ids) => { concluirSelecao(ids); fecharDrawer() }}
          onFechar={fecharDrawer}
        />
      )}

      {/* RI-603: barra fixa no rodapé só com "Cancelar" e "Salvar edições" ("Etapa atual" e "Etapa 1/3" ficam fora, como no Figma) */}
      <footer className="apl-barra">
        <div className="apl-barra__acoes">
          <button type="button" className="apl-botao-secundario" onClick={onVoltar}>Cancelar</button>
          <button type="button" className="apl-botao-primario" onClick={salvar}>Salvar edições</button>
        </div>
      </footer>
    </div>
  )
}
