// Tematização T4: imprime, por marca, atividades, status, progresso, desempenho e eixos por seção do Lab. de Redação
// (e um resumo das outras disciplinas), confere o COC com a spec e compara o SAS com uma linha de base salva.
// Uso: node scripts/conferir-marcas.mjs [--salvar-base]   (gera scripts/saida/<marca>.json)
import { createServer } from 'vite'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const raiz = join(dirname(fileURLToPath(import.meta.url)), '..')
const saida = join(raiz, 'scripts', 'saida')
mkdirSync(saida, { recursive: true })

async function gerar(marcaId) {
  // marca.js lê window.location.search; cada marca usa um servidor novo (módulos novos)
  globalThis.window = { location: { search: `?m=${marcaId}` } }
  const server = await createServer({ root: raiz, logLevel: 'silent', server: { middlewareMode: true }, appType: 'custom' })
  try {
    const carregar = (p) => server.ssrLoadModule(p)
    const data = (await carregar('/src/mock-data.json')).default
    const disc = await carregar('/src/lib/disciplina.js')
    const mat = await carregar('/src/lib/caderno.js')
    const sec = await carregar('/src/lib/capitulo.js')
    const hubA = await carregar('/src/lib/hubAtividades.js')
    let colecao = disc.colecaoDaTurma
    if (existsSync(join(raiz, 'src', 'marca.js'))) colecao = (await carregar('/src/marca.js')).default.colecaoDaTurma ?? colecao

    const redacao = data.disciplinas.find((d) => d.id === 'Laboratório de Redação')
    const turmas = {}
    for (const turma of data.turmas) {
      const atividades = disc.gerarAtividades(turma, redacao)
      const caderno = redacao.cadernos[0].nome
      const doCaderno = mat.atividadesDaCaderno(turma, redacao, caderno)
      const capitulos = mat.capitulosDaCaderno(doCaderno, redacao).map((s) => ({
        nome: s.nome,
        progresso: sec.progressoCapitulo(s.atividades),
        desempenho: sec.desempenhoCapitulo(s.atividades),
        eixos: sec.eixosDaCapitulo(s.atividades).map((g) => `${g.eixo} (${g.atividades.map((a) => a.ordem + 1).join(', ')})`),
      }))
      const outras = data.disciplinas.filter((d) => d.id !== redacao.id).map((d) => {
        const as = disc.gerarAtividades(turma, d)
        return `${d.id}: ${as.length} · ${as.map((a) => `${a.nome}|${a.status}|${a.paraCorrigir}|${a.cartoesPendentes}`).join(' ; ')}`
      })
      turmas[turma.nome] = {
        colecao: colecao(turma),
        progressoCaderno: mat.progressoCaderno(doCaderno),
        turmasDoCaderno: mat.turmasDoCaderno(turma, data.turmas, colecao).map((t) => t.nome),
        atividades: atividades.map((a) => `${a.ordem + 1}. ${a.nome} | ${a.capitulo} | ${a.eixo} | ${a.status} | ${a.subtitulo} | ${a.docente} | corrigir ${a.paraCorrigir} | cartões ${a.cartoesPendentes}`),
        cards: disc.calcularCardsStatus(atividades),
        capitulos,
        outras,
      }
    }
    const hub = hubA.carregarAtividadesHub().map((l) => `${l.n}. ${l.nome} | ${l.tipo} | ${l.rotulo} | ${l.docente} | ${l.href ?? ''}`)
    return { marca: marcaId, tipos: hubA.OPCOES_TIPO, turmas, hub }
  } finally {
    await server.close()
  }
}

const salvarBase = process.argv.includes('--salvar-base')
const erros = []
const confere = (cond, msg) => { if (!cond) erros.push(msg) }

for (const marcaId of salvarBase ? ['sas'] : ['sas', 'coc']) {
  const r = await gerar(marcaId)
  const arquivo = join(saida, salvarBase ? 'sas-base.json' : `${marcaId}.json`)
  writeFileSync(arquivo, JSON.stringify(r, null, 2))
  console.log(`\n=== ${marcaId.toUpperCase()} → ${arquivo}`)
  for (const nome of ['1ª Série A', '1ª Série B', '3ª Série A']) {
    const t = r.turmas[nome]
    console.log(`\n${nome} · coleção ${t.colecao} · matéria ${t.progressoCaderno}% · caderno: ${t.turmasDoCaderno.join(', ')}`)
    for (const s of t.capitulos) console.log(`  ${s.nome}: ${s.progresso}% / ${s.desempenho}% · ${s.eixos.join(' · ')}`)
    if (nome === '1ª Série A') t.atividades.forEach((a) => console.log(`    ${a}`))
  }
  console.log('\nHub de Atividades (linhas 5 a 7):')
  r.hub.slice(4, 7).forEach((l) => console.log(`  ${l}`))
}

if (!salvarBase) {
  const sas = JSON.parse(readFileSync(join(saida, 'sas.json'), 'utf8'))
  const coc = JSON.parse(readFileSync(join(saida, 'coc.json'), 'utf8'))
  const caminhoBase = join(saida, 'sas-base.json')
  if (existsSync(caminhoBase)) {
    const base = readFileSync(caminhoBase, 'utf8')
    confere(base === JSON.stringify(sas, null, 2), 'SAS diferente da linha de base (sas-base.json)')
  } else erros.push('sem linha de base do SAS (rode com --salvar-base antes da mudança)')

  // RI-1207 / CA-1206
  const a1 = coc.turmas['1ª Série A'], a3 = coc.turmas['3ª Série A']
  confere(a1.colecao === 'Infinito' && a3.colecao === 'Terceirão', 'coleções do COC')
  confere(a1.capitulos.map((s) => s.nome).join() === 'Temas em tendência,Infinito Redação,Banco de propostas', 'seções da 1ª A no COC')
  confere(a3.capitulos[1].nome === 'Terceirão Redação', '3ª seção da 3ª A no COC')
  confere(a3.turmasDoCaderno.join() === '3ª Série A,3ª Série B,3ª Série C,3ª Série D', 'turmas do caderno 3ª A no COC')
  confere(coc.turmas['1ª Série A'].turmasDoCaderno.length === 3 && coc.turmas['2ª Série A'].turmasDoCaderno.length === 4, 'turmas do caderno 1ª e 2ª no COC')
  confere(sas.turmas['3ª Série A'].colecao === 'Pré-vestibular' && sas.turmas['3ª Série A'].turmasDoCaderno.join() === '3ª Série A,3ª Série B', 'SAS 3ª A')
  // RI-1208 / CA-1207 / CA-1208
  const nomes = a1.atividades.map((a) => a.split(' | ')[0].replace(/^\d+\. /, ''))
  confere(nomes.length === 30, '30 atividades no COC')
  confere(nomes[0] === 'A banalização da violência no Brasil', 'atividade 1 do COC')
  confere(nomes[9] === 'Medidas para o enfrentamento da recorrência da insegurança alimentar no Brasil', 'atividade 10 do COC')
  confere(nomes[10] === 'Perspectivas acerca do envelhecimento na sociedade brasileira', 'atividade 11 do COC')
  for (const nome of Object.keys(sas.turmas)) {
    const s = sas.turmas[nome], c = coc.turmas[nome]
    confere(JSON.stringify(s.cards) === JSON.stringify(c.cards), `cards de status iguais (${nome})`)
    confere(s.progressoCaderno === c.progressoCaderno, `progresso da matéria igual (${nome})`)
    confere(s.capitulos.map((x) => `${x.progresso}/${x.desempenho}`).join() === c.capitulos.map((x) => `${x.progresso}/${x.desempenho}`).join(), `progresso/desempenho iguais (${nome})`)
    confere(s.atividades.slice(10).map((l) => l.replace(/ \| [^|]+Redação \| /, ' | ')).join() === c.atividades.slice(10).map((l) => l.replace(/ \| [^|]+Redação \| /, ' | ')).join(), `atividades 11 a 30 iguais (${nome})`)
    confere(s.atividades.map((l) => l.split(' | ').slice(3).join('|')).join() === c.atividades.map((l) => l.split(' | ').slice(3).join('|')).join(), `status/docente/subtítulo por posição iguais (${nome})`)
    confere(JSON.stringify(s.outras) === JSON.stringify(c.outras), `outras disciplinas iguais (${nome})`)
  }
  confere(a1.atividades.filter((a) => a.includes('Aguardando correção')).length === 1 && a1.atividades[1].includes('Aguardando correção'), 'Aguardando correção só na atividade 2 (1ª A)')
  const sec = (t, n) => t.capitulos.find((s) => s.nome === n)
  confere(`${sec(a1, 'Temas em tendência').progresso}/${sec(a1, 'Temas em tendência').desempenho}` === '20/95', 'Temas em tendência 20%/95%')
  confere(`${sec(a1, 'Banco de propostas').progresso}/${sec(a1, 'Banco de propostas').desempenho}` === '40/65', 'Banco de propostas 40%/65%')
  confere(`${sec(a1, 'Infinito Redação').progresso}/${sec(a1, 'Infinito Redação').desempenho}` === '30/77', 'Infinito Redação 30%/77%')
  const linhas = coc.hub.slice(4, 7).map((l) => l.split(' | ')[0].replace(/^\d+\. /, ''))
  confere(linhas.join(' ; ') === 'A valorização da cultura ; A valorização da cultura ; O papel do Estado diante dos riscos ambientais urbanos', 'linhas 5 a 7 do Hub de Atividades no COC')
  // RI-1209 / CA-1209 e contagem de eixos
  confere(sec(a1, 'Temas em tendência').eixos.join(' · ') === 'Direitos e Cidadania (1, 3, 10) · Tecnologia (4, 7) · Meio Ambiente (5, 6) · Cultura (2, 9) · Trabalho (8)', 'eixos de Temas em tendência no COC')
  const total = {}
  a1.atividades.forEach((l) => { const e = l.split(' | ')[2]; total[e] = (total[e] ?? 0) + 1 })
  confere((total['Direitos e Cidadania'] === 10 && total.Cultura === 5 && total.Tecnologia === 4 && total.Educação === 3 && total.Saúde === 3 && total.Trabalho === 3 && total['Meio Ambiente'] === 2), `total de eixos do COC ${JSON.stringify(total)}`)
  // RI-1205
  confere(!JSON.stringify(coc).includes('SAS'), '"SAS" nos dados do COC')
  confere(coc.tipos.includes('Avaliação COC Educação'), 'tipo "Avaliação COC Educação" no COC')

  console.log(erros.length ? `\n✗ ${erros.length} falha(s):\n- ${erros.join('\n- ')}` : '\n✓ Todas as conferências passaram (SAS idêntico à base; COC conforme a spec)')
  process.exitCode = erros.length ? 1 : 0
}
