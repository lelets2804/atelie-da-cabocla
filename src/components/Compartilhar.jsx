import { useEffect, useRef, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Share2, Link2, Check, MessageCircle, Globe } from 'lucide-react'

// Botão "Compartilhar": no celular abre a janela de compartilhar do sistema;
// no computador mostra as opções de copiar o link, WhatsApp e Facebook.
export default function Compartilhar({ titulo, texto, url, className = '' }) {
  const [aberto, setAberto] = useState(false)
  const [copiado, setCopiado] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function fora(e) {
      if (ref.current && !ref.current.contains(e.target)) setAberto(false)
    }
    document.addEventListener('mousedown', fora)
    return () => document.removeEventListener('mousedown', fora)
  }, [])

  async function aoClicar() {
    const celular = window.matchMedia('(pointer: coarse)').matches
    if (celular && navigator.share) {
      try {
        await navigator.share({ title: titulo, text: texto, url })
        return
      } catch (e) {
        if (e?.name === 'AbortError') return
      }
    }
    setAberto((a) => !a)
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(url)
    } catch {
      window.prompt('Copie o link:', url)
    }
    setCopiado(true)
    setTimeout(() => {
      setCopiado(false)
      setAberto(false)
    }, 1500)
  }

  const item = 'flex w-full items-center gap-3 px-4 py-3 text-left font-texto text-sm text-creme/80 transition-colors hover:bg-creme/5 hover:text-creme'

  return (
    <div ref={ref} className={`relative ${className}`}>
      <button
        type="button"
        onClick={aoClicar}
        className="flex items-center gap-2 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/75 transition-colors hover:text-creme"
        aria-expanded={aberto}
      >
        <Share2 className="h-4 w-4" />
        Compartilhar
      </button>

      <AnimatePresence>
        {aberto && (
          <motion.div
            className="absolute left-0 top-full z-40 mt-3 w-60 overflow-hidden border border-linha bg-musgo shadow-2xl shadow-black/40"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
          >
            <button type="button" onClick={copiar} className={item}>
              {copiado ? <Check className="h-4 w-4 text-ouro-claro" /> : <Link2 className="h-4 w-4" />}
              {copiado ? 'Link copiado!' : 'Copiar link'}
            </button>
            <a href={`https://wa.me/?text=${encodeURIComponent(`${texto} ${url}`)}`} target="_blank" rel="noreferrer" className={item} onClick={() => setAberto(false)}>
              <MessageCircle className="h-4 w-4" />
              WhatsApp
            </a>
            <a href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`} target="_blank" rel="noreferrer" className={item} onClick={() => setAberto(false)}>
              <Globe className="h-4 w-4" />
              Facebook
            </a>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}