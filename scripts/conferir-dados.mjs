// Rodada 2, fase 1: confere dados e gerador, por marca (SAS e COC). Nada vai para o bundle.
// 1) contagens do RI-2510 por turma; 2) ciclo de status do Lab (RI-2504); 3) T1 e T2 (RI-2508, RI-2509);
// 4) diff do gerador contra a saída da rodada 1 (scripts/baseline/); 5) modelo turmas × cadernos (RI-2503).
// Uso: node scripts/conferir-dados.mjs   (sai com código 1 se algum teste falhar)
import { createServer } from 'vite'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const LP = 'Língua Portuguesa'
const REDACAO = 'Redação'
const LAB = 'Laboratório de Redação'
const CICLO_LAB = ['Em andamento', 'Finalizada', 'Agendada', 'Agendada', 'Finalizada', 'Não agendada']
const iso = (d) => (d ? d.toISOString() : null)
const falhas = []
const confere = (ok, msg) => { if (!ok) falhas.push(msg) }
// Conflito que espera decisão do usuário (ver relatório da fase 1): continua aparecendo, mas não derruba o código de saída
const pendentes = []
const pendenteDecisao = (ok, msg) => { if (!ok) pendentes.push(msg) }

async function conferir(marcaId) {
  globalThis.window = { location: { search: `?m=${marcaId}` } }
  const server = await createServer({ root: raiz, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' })
  try {
    const carregar = (p) => server.ssrLoadModule(p)
    const data = (await carregar('/src/mock-data.json')).default
    const disc = await carregar('/src/lib/disciplina.js')
    const cap = await carregar('/src/lib/capitulo.js')
    const tc = await carregar('/src/lib/turmasCadernos.js')
    const marca = (await carregar('/src/marca.js')).default
    const porId = Object.fromEntries(data.disciplinas.map((d) => [d.id, d]))
    const baseline = JSON.parse(readFileSync(join(raiz, 'scripts', 'baseline', `gerador-rodada1-${marcaId}.json`), 'utf8'))

    confere(data.disciplinas.map((d) => d.id).join('|') === [LP, REDACAO, LAB].join('|'), `${marcaId}: disciplinas do mock diferem de LP, Redação e Lab`)

    // 1) contagens por turma
    const contagens = []
    for (const t of data.turmas) {
      const linha = { turma: t.nome }
      let total = 0
      for (const d of data.disciplinas) {
        const todas = disc.gerarAtividades(t, d)
        const visiveis = disc.visiveisNaAba(todas)
        linha[d.id] = { total: todas.length, visiveis: visiveis.length }
        total += visiveis.length
      }
      linha.atividadesN = total // "Atividades (N)" da Visão geral = soma das visíveis (RI-2510)
      contagens.push(linha)
      const lab = disc.gerarAtividades(t, porId[LAB])
      confere(lab.length === 30, `${marcaId} ${t.nome}: Lab não tem 30 atividades`)
      confere(linha[LAB].visiveis === 25, `${marcaId} ${t.nome}: Lab não tem 25 visíveis (${linha[LAB].visiveis})`)
      confere(lab.every((a) => a.status !== 'Criada'), `${marcaId} ${t.nome}: Lab tem "Criada"`)
      const esperadaRedacao = t.id === 't-2b' ? 3 : 2
      confere(linha[REDACAO].visiveis === esperadaRedacao, `${marcaId} ${t.nome}: Redação com ${linha[REDACAO].visiveis} visíveis, esperado ${esperadaRedacao}`)
      confere(disc.gerarAtividades(t, porId[REDACAO]).every((a) => a.status !== disc.STATUS_AGUARDANDO), `${marcaId} ${t.nome}: Redação com "Aguardando correção"`)
      // 2) ciclo do Lab, antes de aplicações da sessão (gerarAtividadesBase) e depois (gerarAtividades, sem registros = igual)
      lab.forEach((a, k) => {
        const esperado = CICLO_LAB[k % 6]
        const ok = a.status === esperado || (esperado === 'Em andamento' && a.status === disc.STATUS_AGUARDANDO) || (esperado === 'Finalizada' && a.status === disc.STATUS_AGUARDANDO)
        confere(ok, `${marcaId} ${t.nome} k=${k}: status ${a.status}, ciclo esperado ${esperado}`)
      })
      confere(lab.filter((a) => a.status === 'Não agendada').map((a) => a.ordem).join() === '5,11,17,23,29', `${marcaId} ${t.nome}: "Não agendada" fora de k = 5, 11, 17, 23, 29`)
      confere(lab.filter((a) => a.status === 'Não agendada').every((a) => !cap.visivelInicial(a)), `${marcaId} ${t.nome}: "Não agendada" do Lab não começa Oculta`)
      confere(lab.every((a) => a.docente === 'Carlos Nunes'), `${marcaId} ${t.nome}: docente do Lab diferente de Carlos Nunes`)
      confere(disc.gerarAtividades(t, porId[REDACAO]).every((a) => a.docente === 'Carlos Nunes'), `${marcaId} ${t.nome}: docente de Redação diferente de Carlos Nunes`)
    }

    // 3) T1 e T2
    const t2a = data.turmas.find((t) => t.id === 't-2a')
    const lab2a = disc.gerarAtividades(t2a, porId[LAB])
    const aguardando = lab2a.filter((a) => a.status === disc.STATUS_AGUARDANDO).map((a) => a.ordem)
    const cartoes = lab2a.filter((a) => disc.rotuloDoStatus(a) === disc.STATUS_CARTOES_PENDENTES).map((a) => a.ordem)
    confere(aguardando.join() === '6,12,18,24', `${marcaId} t-2a: "Aguardando correção" em ${aguardando} (esperado 6,12,18,24)`)
    confere(cartoes.join() === '0', `${marcaId} t-2a: "Cartões pendentes" em ${cartoes} (esperado 0)`)
    const t1b = data.turmas.find((t) => t.id === 't-1b')
    const k5 = disc.gerarAtividades(t1b, porId[LAB])[5]
    confere(k5.status === 'Não agendada' && k5.capitulo === 'Temas em tendência', `${marcaId} t-1b k=5: ${k5.status} | ${k5.capitulo}`)
    // T2 pede o eixo Direitos e Cidadania no k = 5. No SAS vale; no COC o k = 5 é Meio Ambiente (marcas/coc.js)
    pendenteDecisao(k5.eixo === 'Direitos e Cidadania', `${marcaId} t-1b k=5 (T2, RI-2508): eixo "${k5.eixo}", a spec pede "Direitos e Cidadania"`)
    confere(!cap.visivelInicial(k5), `${marcaId} t-1b k=5 não começa Oculta`)

    // 4) diff contra a rodada 1
    const diff = {}
    for (const d of [LP, LAB]) {
      for (const t of data.turmas) {
        const antes = baseline[d][t.id]
        const depois = disc.gerarAtividades(t, porId[d]).map((a) => ({ ...a, rotulo: disc.rotuloDoStatus(a) }))
        confere(antes.length === depois.length, `${marcaId} ${d} ${t.nome}: ${antes.length} → ${depois.length} atividades`)
        antes.forEach((a0, k) => {
          const a1 = depois[k]
          const a0n = { ...a0, caderno: a0.materia } // a chave `materia` virou `caderno` (PAD-2104)
          delete a0n.materia
          for (const campo of new Set([...Object.keys(a0n), ...Object.keys(a1)])) {
            const v0 = JSON.stringify(a0n[campo]); const v1 = JSON.stringify(campo === 'inicio' || campo === 'fim' ? iso(a1[campo]) : a1[campo])
            if (v0 === v1) continue
            const chave = `${d} · k%6=${k % 6} · ${campo}`
            diff[chave] = (diff[chave] ?? 0) + 1
          }
        })
      }
    }
    for (const chave of Object.keys(diff)) {
      const [d, ciclo, campo] = chave.split(' · ')
      if (d === LP) confere(false, `${marcaId}: LP mudou (${chave})`)
      else if (campo === 'docente') continue
      else confere(ciclo === 'k%6=3' || ciclo === 'k%6=5', `${marcaId}: Lab mudou fora de k%6 = 3 e 5 (${chave})`)
    }

    // 5) turmas × cadernos
    const cadernosPorTurma = {}
    for (const t of data.turmas) {
      const cs = tc.cadernosDaTurma(t)
      cadernosPorTurma[t.nome] = cs.map((c) => `${c.nome}${c.compartilhado ? ` (compartilhado: ${tc.turmasDoCaderno(t, c).length})` : ''}`)
      confere(cs.length === 3, `${marcaId} ${t.nome}: ${cs.length} cadernos, esperado 3 (Gramática, Redação, Lab; Literatura oculta, C-59)`)
    }
    const cardsHub = Object.fromEntries(data.series.map((s) => [s, tc.cadernosDaSerie(s).length]))

    // 6) Hub de Atividades (spec v2.1, fase 6): 9 linhas; cards 1, 1, 1, 3, 1, 2 (linha 3 = outra atividade, Agendada, 01/12); linhas 2 a 4 ligadas ao gerador
    const ha = await carregar('/src/lib/hubAtividades.js')
    const lista = ha.carregarAtividadesHub()
    const c = ha.calcularCardsHub(ha.filtrarHub(lista, '', ha.FILTROS_PADRAO_HUB))
    const cardsAtividades = [c.cartoesPendentes, c.paraCorrigir, c.criadas, c.agendadas, c.emAndamento, c.finalizadas]
    confere(lista.length === 9, `${marcaId}: Hub de Atividades com ${lista.length} linhas, esperado 9`)
    confere(cardsAtividades.join(',') === '1,1,1,3,1,2', `${marcaId}: cards do Hub de Atividades ${cardsAtividades.join(',')}, esperado 1,1,1,3,1,2`)
    confere(lista.filter((a) => a.href).map((a) => a.n).join(',') === '2,3,4', `${marcaId}: linhas clicáveis do Hub de Atividades diferem de 2, 3 e 4`)
    confere(ha.ITENS_POR_PAGINA.join(',') === '10,25,50', `${marcaId}: itens por página do Hub de Atividades diferem de 10, 25 e 50`)

    // 7) Hub de Recursos (fase 7): textos gerados, Lab no topo, "Em uso" do Lab = as 11 turmas, filtro de disciplina do Lab
    const rec = await carregar('/src/lib/recursos.js')
    const { descricoes, terceiraMateria } = data.recursos
    confere(Object.keys(descricoes).length === 27, `${marcaId}: Recursos com ${Object.keys(descricoes).length} descrições, esperado 27`)
    confere(Object.keys(terceiraMateria).length === 26, `${marcaId}: Recursos com ${Object.keys(terceiraMateria).length} 3ª matérias, esperado 26`)
    confere(!rec.ACESSADOS.some((c) => c.lab) && rec.MEUS_CADERNOS[12].lab && rec.MEUS_CADERNOS.slice(0, 12).every((c) => !c.lab), `${marcaId}: Lab deve ficar fora de Acessados e na 13ª posição de Meus cadernos`)
    confere(rec.MEUS_CADERNOS.length === 29, `${marcaId}: Meus cadernos com ${rec.MEUS_CADERNOS.length} cards, esperado 29 (Lab + 28)`)
    const semTexto = [...rec.MEUS_CADERNOS, ...rec.ACESSADOS].filter((v) => !v.tipo && !descricoes[v.titulo]).map((v) => v.titulo)
    confere(semTexto.length === 0, `${marcaId}: cadernos sem descrição gerada: ${[...new Set(semTexto)].join(', ')}`)
    // Um card do Lab por série (3); "Em uso" de cada um lista só as turmas da série; juntos cobrem as 11 turmas
    confere(rec.CARDS_LAB.length === 3, `${marcaId}: ${rec.CARDS_LAB.length} cards do Lab, esperado 3`)
    const linhasLab = rec.CARDS_LAB.flatMap((c) => rec.linhasEmUso(c))
    confere(linhasLab.length === data.turmas.length && data.turmas.every((t) => linhasLab.some((l) => l.href === `#/turmas/${t.id}/cadernos/laboratorio-de-redacao`)), `${marcaId}: "Em uso" dos cards do Lab não cobre as ${data.turmas.length} turmas`)
    const soLab = rec.filtrar(rec.resultados({ termo: '', filtroSel: {}, discs: [] }), {}, [rec.LAB])
    confere(soLab.length === 3 && soLab.every((c) => c.lab), `${marcaId}: filtro de disciplina "${rec.LAB}" devolveu ${soLab.length} cards, esperado 3`)
    confere(rec.MEUS_CADERNOS.filter((c) => c.lab).length === 1, `${marcaId}: Meus cadernos deve ter só 1 card do Lab`)
    const recursos = { descricoes: Object.keys(descricoes).length, terceiraMateria: Object.keys(terceiraMateria).length, acessados: rec.ACESSADOS.length, meusCadernos: rec.MEUS_CADERNOS.length, linhasLab: linhasLab.length }
    return { marca: marcaId, nome: marca.nome, contagens, diffGeradorRodada1: diff, cardsHubPorSerie: cardsHub, cadernosDaTurma1B: cadernosPorTurma['1ª Série B'], cardsAtividades, recursos }
  } finally {
    await server.close()
  }
}

const relatorio = []
for (const m of ['sas', 'coc']) relatorio.push(await conferir(m))
for (const r of relatorio) {
  console.log(`\n=== ${r.nome} ===`)
  console.log('Turma · Lab total/visíveis · Redação total/visíveis · LP total/visíveis · Atividades (N)')
  for (const c of r.contagens) console.log(`${c.turma} · ${c[LAB].total}/${c[LAB].visiveis} · ${c[REDACAO].total}/${c[REDACAO].visiveis} · ${c[LP].total}/${c[LP].visiveis} · ${c.atividadesN}`)
  console.log('Diff do gerador (campos que mudaram desde a rodada 1, nº de atividades):')
  for (const [k, v] of Object.entries(r.diffGeradorRodada1)) console.log(`  ${k}: ${v}`)
  console.log('Cards do Hub (visão Cadernos) por série:', r.cardsHubPorSerie)
  console.log('Cards do Hub de Atividades (Cartões pendentes, Para corrigir, Criadas, Agendadas, Em andamento, Finalizadas):', r.cardsAtividades.join(', '))
  console.log('Recursos:', r.recursos)
}
console.log(pendentes.length ? `\nPENDENTE DE DECISÃO (${pendentes.length}):\n- ${pendentes.join('\n- ')}` : '')
console.log(falhas.length ? `\nFALHOU (${falhas.length}):\n- ${falhas.slice(0, 40).join('\n- ')}` : '\nTudo conferido: 0 falhas.')
process.exit(falhas.length ? 1 : 0)
