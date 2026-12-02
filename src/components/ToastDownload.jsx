import { useEffect } from 'react'
import { DownloadIcone, CfgIcone, XIcone, Upload, CheckCircle } from './Icons.jsx'

// Enviar cartões RI-710/PAD-709: `titulo` e `arquivo` (a descrição) vêm por props; `icone` 'envio' usa o upload e
// 'sucesso' o check do design system (Ajustes gerais RI-1039)
// Proposta RI-413/PAD-406: toast neutro (440×74) no canto superior direito; some sozinho em 5 s; nada é baixado
// Materiais reais RI-1310: no download real, a descrição é "Materiais da proposta" (zip) ou "Proposta de redação" (PDF)
const ICONES = { agenda: <CfgIcone nome="agenda" size={20} />, envio: <Upload />, sucesso: <CheckCircle /> }

export default function ToastDownload({ toast, onFechar }) {
  // O `id` muda a cada download: um novo toast substitui o atual e reinicia os 5 s
  useEffect(() => {
    if (!toast) return undefined
    const t = window.setTimeout(onFechar, 5000)
    return () => window.clearTimeout(t)
  }, [toast?.id])

  if (!toast) return null
  return (
    <div className="prop-toast" role="status" aria-live="polite">
      <span className="prop-toast__icone">{ICONES[toast.icone] ?? <DownloadIcone />}</span>
      <div className="prop-toast__texto">
        <strong>{toast.titulo ?? 'Download iniciado'}</strong>
        <span>{toast.arquivo}</span>
      </div>
      <button type="button" className="prop-toast__fechar" onClick={onFechar} aria-label="Fechar">
        <XIcone />
      </button>
    </div>
  )
}
