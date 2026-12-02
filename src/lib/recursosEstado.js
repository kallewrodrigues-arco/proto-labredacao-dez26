import { FAVORITOS_INICIAIS, BUSCAS_RECENTES, CADERNOS_POR_VEZ } from './recursos.js'

// RI-2401: estado do Hub de Recursos guardado no App (como os outros hubs). Favoritos e buscas recentes ficam só em memória
// (RI-2405): recarregar a página volta a este padrão
export const ESTADO_PADRAO_RECURSOS = {
  filtroSel: {},
  discs: [],
  termo: '',
  buscas: BUSCAS_RECENTES,
  favoritos: FAVORITOS_INICIAIS,
  acessadosN: 4,
  cadernosN: CADERNOS_POR_VEZ,
  resultadosN: 30,
}
