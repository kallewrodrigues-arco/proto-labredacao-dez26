import { useRef, useState } from 'react'
import DrawerEnvioCartoes from './DrawerEnvioCartoes.jsx'
import { registrarEnvioCartoes } from '../lib/aplicacoes.js'
import { descricaoDoEnvio } from '../lib/envioCartoes.js'

// Enviar cartões RI-701 a RI-711 + Ajustes gerais RI-1034/PAD-1011: o único drawer "Enviar cartões-resposta" (TELA-008),
// aberto sobre a tela atual (TELA-002, 004, 005 ou 006). Ao enviar, registra o envio, fecha, mostra o toast
// "Cartões enviados" e muda `versao` para a tela reler as atividades. Ao fechar, o foco volta a quem abriu (RI-711).
export default function useEnvioCartoes({ turmaId, disciplinaId, onToast }) {
  const [atividade, setAtividade] = useState(null)
  // TELA-014 RI-2010: a lista abre o drawer na turma de referência da linha (`turmaDaVez`); as outras telas usam `turmaId`
  const turmaDaVez = useRef(null)
  const [versao, setVersao] = useState(0)
  const retorno = useRef(null)

  const abrir = (a, outraTurmaId = null) => {
    turmaDaVez.current = outraTurmaId
    retorno.current = document.activeElement
    setAtividade(a)
  }
  const fechar = () => {
    setAtividade(null)
    window.setTimeout(() => { if (retorno.current?.isConnected) retorno.current.focus() }, 0)
  }
  const concluir = (n) => {
    registrarEnvioCartoes({ turmaId: turmaDaVez.current ?? turmaId, disciplinaId, ordem: atividade.ordem })
    setVersao((v) => v + 1)
    onToast({ id: Date.now(), titulo: 'Cartões enviados', arquivo: descricaoDoEnvio(n), icone: 'envio' })
    fechar()
  }

  const drawer = atividade ? <DrawerEnvioCartoes onFechar={fechar} onEnviado={concluir} /> : null
  return { abrir, drawer, versao }
}
