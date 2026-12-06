import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import MandalaIcone from '../components/MandalaIcone'
import { usePagina } from '../lib/pagina'

export default function NaoEncontrada({ texto = 'O endereço que você abriu não existe ou mudou de lugar.' }) {
  usePagina('Página não encontrada')

  return (
    <section className="flex min-h-[80vh] items-center justify-center px-6 pb-20 pt-32">
      <motion.div className="max-w-md text-center" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
        <MandalaIcone className="mx-auto h-20 w-20 opacity-70" />
        <h1 className="mt-6 font-elegante text-5xl font-medium text-creme">Não encontramos</h1>
        <p className="mt-4 font-texto text-sm leading-relaxed text-creme/60">{texto}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
          <Link to="/produtos" className="rounded-sm bg-creme px-7 py-4 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-noite transition-colors hover:bg-ouro-claro">
            Ver o catálogo
          </Link>
          <Link to="/" className="font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/70 underline decoration-ouro/60 underline-offset-[6px] hover:text-creme">
            Página inicial
          </Link>
        </div>
      </motion.div>
    </section>
  )
}