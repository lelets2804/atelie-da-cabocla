import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Copy, Check, QrCode } from 'lucide-react'
import QRCode from 'qrcode'
import { gerarPixCopiaECola } from '../lib/pix'
import { PIX_CHAVE } from '../config'

function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// QR Code + "Pix Copia e Cola" com o valor exato da compra
export default function PagamentoPix({ valor, numeroPedido, compacto = false }) {
  const codigo = gerarPixCopiaECola({ valor, identificador: `PEDIDO${numeroPedido}` })
  const [imagem, setImagem] = useState('')
  const [copiado, setCopiado] = useState('')

  useEffect(() => {
    let ativo = true
    QRCode.toDataURL(codigo, { margin: 1, width: 480, color: { dark: '#0e1511', light: '#f2ebde' } })
      .then((url) => ativo && setImagem(url))
      .catch(() => ativo && setImagem(''))
    return () => {
      ativo = false
    }
  }, [codigo])

  async function copiar(texto, qual) {
    try {
      await navigator.clipboard.writeText(texto)
    } catch {
      // Navegadores antigos: seleciona o texto num campo escondido e copia
      const campo = document.createElement('textarea')
      campo.value = texto
      document.body.appendChild(campo)
      campo.select()
      document.execCommand('copy')
      campo.remove()
    }
    setCopiado(qual)
    setTimeout(() => setCopiado(''), 2000)
  }

  return (
    <div className={`rounded-sm border border-ouro/30 bg-noite/60 text-left ${compacto ? 'p-4' : 'p-5 sm:p-6'}`}>
      <p className="flex items-center gap-2 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-ouro-claro">
        <QrCode className="h-4 w-4" />
        Pague com Pix · {formatarPreco(valor)}
      </p>

      <div className={`mt-4 flex flex-col items-center gap-5 ${compacto ? '' : 'sm:flex-row sm:items-start'}`}>
        <div className="flex h-48 w-48 shrink-0 items-center justify-center rounded-sm bg-creme p-2">
          {imagem ? (
            <img src={imagem} alt="QR Code do Pix" className="h-full w-full" />
          ) : (
            <span className="font-texto text-xs text-noite/60">Gerando QR Code...</span>
          )}
        </div>

        <div className="w-full min-w-0 flex-1">
          <ol className="list-decimal space-y-1 pl-4 font-texto text-xs leading-relaxed text-creme/70">
            <li>Abra o app do seu banco e escolha <strong className="text-creme">Pix</strong>.</li>
            <li>Aponte a câmera para o QR Code <span className="text-creme/50">ou</span> use o <strong className="text-creme">Pix Copia e Cola</strong>.</li>
            <li>Confira o valor de <strong className="text-creme">{formatarPreco(valor)}</strong> e confirme.</li>
            <li>Mande o comprovante pelo WhatsApp.</li>
          </ol>

          <p className="mt-4 font-texto text-[11px] uppercase tracking-[0.18em] text-creme/45">Pix Copia e Cola</p>
          <div className="mt-1.5 flex gap-2">
            <input
              readOnly
              value={codigo}
              onFocus={(e) => e.target.select()}
              className="min-w-0 flex-1 rounded-sm border border-linha bg-noite/70 px-3 py-2 font-mono text-[11px] text-creme/80 outline-none"
              aria-label="Código Pix Copia e Cola"
            />
            <motion.button
              type="button"
              onClick={() => copiar(codigo, 'codigo')}
              className="flex shrink-0 items-center gap-1.5 rounded-sm bg-creme px-3 py-2 font-texto text-[11px] font-semibold uppercase tracking-[0.15em] text-noite"
              whileTap={{ scale: 0.95 }}
            >
              <AnimatePresence mode="wait" initial={false}>
                <motion.span key={copiado === 'codigo' ? 's' : 'n'} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-1.5">
                  {copiado === 'codigo' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copiado === 'codigo' ? 'Copiado' : 'Copiar'}
                </motion.span>
              </AnimatePresence>
            </motion.button>
          </div>

          <p className="mt-3 font-texto text-xs text-creme/55">
            Chave Pix (e-mail):{' '}
            <button type="button" onClick={() => copiar(PIX_CHAVE, 'chave')} className="text-ouro-claro underline decoration-ouro/40 underline-offset-4">
              {PIX_CHAVE}
            </button>
            {copiado === 'chave' && <span className="ml-2 text-creme/70">copiada!</span>}
          </p>
        </div>
      </div>
    </div>
  )
}