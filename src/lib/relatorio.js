// TELA-011 (Ajustes gerais RI-1026 a RI-1028/PAD-1008): valores fixos do relatório, coerentes entre si — a soma das
// competências é o desempenho médio e a nota final de cada estudante é a soma das competências dele

export const DESEMPENHO_MEDIO = 680

export const COMPETENCIAS = [
  { codigo: 'C1', nome: 'Dominar a escrita formal', nota: 168 },
  { codigo: 'C2', nome: 'Compreender o tema', nota: 132 },
  { codigo: 'C3', nome: 'Interpretar e organizar ideias', nota: 128 },
  { codigo: 'C4', nome: 'Dominar a argumentação', nota: 164 },
  { codigo: 'C5', nome: 'Propor solução respeitosa', nota: 88 },
]

// RI-1027: 160 ou mais = Desafiar; de 100 a 159 = Acompanhar; abaixo de 100 = Intervir
export function etiquetaDaNota(nota) {
  if (nota >= 160) return { texto: 'Desafiar', tom: 'sucesso' }
  if (nota >= 100) return { texto: 'Acompanhar', tom: 'aviso' }
  return { texto: 'Intervir', tom: 'erro' }
}

// RI-1026: x = N − 4 estudantes participaram; P = arredondamento de x ÷ N
export function participacao(turma) {
  const total = turma.estudantes
  const participaram = total - 4
  return { total, participaram, percentual: Math.round((participaram / total) * 100) }
}

// RI-1028: gráfico "Desempenho em redações ENEM" — 7 atividades (barras) e a linha do simulado entre a 3ª e a 6ª
export const GRAFICO = {
  datas: ['05 set', '12 set', '19 set', '26 set', '03 out', '10 out', '17 out'],
  barras: [600, 700, 500, 800, 700, 700, 500],
  linha: [{ indice: 2, valor: 580 }, { indice: 5, valor: 800 }],
}

// RI-1028: as 10 linhas da página 1 da tabela "Estudantes" (C1 a C5; a nota final é a soma)
const ESTUDANTES = [
  ['Ana Carolina', 160, 160, 120, 160, 160],
  ['Carlos Silva', 200, 200, 160, 200, 160],
  ['Maria Oliveira', 160, 160, 160, 120, 160],
  ['Lucas Pereira', 160, 120, 160, 160, 160],
  ['Fernanda Costa', 120, 120, 120, 120, 120],
  ['Rafael Almeida', 120, 160, 120, 120, 80],
  ['Pedro Souza', 80, 40, 40, 80, 40],
  ['Juliana Martins', 0, 0, 0, 0, 0],
  ['Gabriela Lima', 0, 0, 0, 0, 0],
  ['Felipe Rocha', 0, 0, 0, 0, 0],
]

export const LINHAS_ESTUDANTES = ESTUDANTES.map(([nome, ...notas]) => ({
  nome,
  notas,
  final: notas.reduce((soma, n) => soma + n, 0),
}))

export const ITENS_POR_PAGINA_RELATORIO = 10

// "680" → "680"; "1000" → "1.000"
export const formatarMilhar = (n) => n.toLocaleString('pt-BR')
