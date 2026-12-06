import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Plus, Check, MessageCircle, Store, QrCode, Hand } from 'lucide-react'
import { PRODUTOS } from '../data/produtos'
import CardProduto from '../components/CardProduto'
import MandalaIcone from '../components/MandalaIcone'
import Compartilhar from '../components/Compartilhar'
import NaoEncontrada from './NaoEncontrada'
import { descricaoDoProduto } from '../utils/descricao'
import { formatarPreco, linkWhatsLoja } from '../lib/whatsapp'
import { usePagina } from '../lib/pagina'

const SUAVE = [0.22, 1, 0.36, 1]

export default function Produto({ onAdicionar }) {
  const { id } = useParams()
  const produto = PRODUTOS.find((p) => String(p.id) === String(id))
  const [adicionado, setAdicionado] = useState(false)

  const descricao = produto ? descricaoDoProduto(produto) : ''
  usePagina(produto?.nome, produto ? `${produto.nome} — ${formatarPreco(produto.preco)}. ${descricao}`.slice(0, 160) : undefined)

  if (!produto) return <NaoEncontrada texto="Esta peça não está mais no catálogo." />

  const url = `${window.location.origin}/produto/${produto.id}`
  const [cor1, cor2] = produto.cores?.length ? produto.cores : ['#1f2b22', '#121a15']

  // Outras peças parecidas: mesmo orixá/entidade primeiro, depois o mesmo tipo
  const relacionados = PRODUTOS.filter((p) => p.id !== produto.id)
    .map((p) => ({ p, nota: (p.divisao === produto.divisao ? 2 : 0) + (p.tipo === produto.tipo ? 1 : 0) }))
    .filter((x) => x.nota > 0)
    .sort((a, b) => b.nota - a.nota)
    .slice(0, 4)
    .map((x) => x.p)

  function adicionar() {
    onAdicionar(produto)
    setAdicionado(true)
    setTimeout(() => setAdicionado(false), 1800)
  }

  return (
    <div className="px-6 pb-28 pt-28">
      <div className="mx-auto max-w-7xl">
        <Link to="/produtos" className="group inline-flex items-center gap-2 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/60 transition-colors hover:text-creme">
          <ArrowLeft className="h-4 w-4 transition-transform group-hover:-translate-x-1" />
          Voltar ao catálogo
        </Link>

        <div className="mt-8 grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Foto */}
          <motion.div
            className="relative aspect-square overflow-hidden bg-musgo sm:aspect-4/5 lg:col-span-7"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: SUAVE }}
          >
            {produto.imagem ? (
              <img src={produto.imagem} alt={produto.nome} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center gap-4" style={{ background: `radial-gradient(circle at 50% 40%, ${cor1}, ${cor2})` }}>
                <MandalaIcone className="h-40 w-40 opacity-80" />
                <span className="font-texto text-[11px] uppercase tracking-[0.2em] text-creme/50">Foto em breve</span>
              </div>
            )}
            {!produto.disponivel && (
              <span className="absolute left-4 top-4 bg-terracota px-3 py-1 font-texto text-[11px] font-semibold uppercase tracking-[0.18em] text-creme">Esgotada</span>
            )}
          </motion.div>

          {/* Informações */}
          <motion.div
            className="lg:col-span-5 lg:pt-6"
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: SUAVE, delay: 0.1 }}
          >
            <p className="font-texto text-[11px] uppercase tracking-[0.24em] text-ouro">
              {[produto.tipo, produto.linha, produto.divisao].filter(Boolean).join(' · ')}
            </p>
            <h1 className="mt-4 font-elegante text-[clamp(2.4rem,5vw,4rem)] font-medium leading-none text-creme">{produto.nome}</h1>
            <p className="mt-5 font-titulo text-2xl text-ouro-claro">{formatarPreco(produto.preco)}</p>

            <div className="mt-8 whitespace-pre-line font-texto text-[15px] leading-relaxed text-creme/70">{descricao}</div>

            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <button
                onClick={adicionar}
                disabled={!produto.disponivel}
                className={`flex flex-1 items-center justify-center gap-2 py-4 font-texto text-xs font-semibold uppercase tracking-[0.2em] transition-colors disabled:cursor-not-allowed disabled:bg-creme/20 disabled:text-creme/50 ${
                  adicionado ? 'bg-ouro text-noite' : 'bg-creme text-noite hover:bg-ouro-claro'
                }`}
              >
                {!produto.disponivel ? (
                  'Esgotada'
                ) : adicionado ? (
                  <>
                    <Check className="h-4 w-4" /> Adicionada à sacola
                  </>
                ) : (
                  <>
                    <Plus className="h-4 w-4" /> Adicionar à sacola
                  </>
                )}
              </button>
              <a
                href={linkWhatsLoja(`Olá! Tenho interesse na peça "${produto.nome}" (${url}).`)}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-2 border border-creme/25 px-6 py-4 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/85 transition-colors hover:border-ouro hover:text-creme"
              >
                <MessageCircle className="h-4 w-4" />
                Tirar dúvida
              </a>
            </div>

            <Compartilhar className="mt-6" titulo={produto.nome} texto={`Olha essa peça do Ateliê da Cabocla: ${produto.nome}`} url={url} />

            <ul className="mt-10 divide-y divide-linha border-y border-linha">
              {[
                { Icone: Hand, texto: 'Feita à mão, peça por peça.' },
                { Icone: QrCode, texto: 'Pagamento por Pix, com QR Code na hora.' },
                { Icone: Store, texto: 'Retirada combinada com você pelo WhatsApp.' },
              ].map(({ Icone, texto }) => (
                <li key={texto} className="flex items-center gap-4 py-4 font-texto text-sm text-creme/65">
                  <Icone className="h-4 w-4 shrink-0 text-ouro" strokeWidth={1.5} />
                  {texto}
                </li>
              ))}
            </ul>
          </motion.div>
        </div>

        {relacionados.length > 0 && (
          <section className="mt-28">
            <h2 className="font-elegante text-4xl font-medium text-creme">
              Você também pode <em className="text-ouro-claro">gostar</em>
            </h2>
            <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-12 sm:gap-x-6 lg:grid-cols-4">
              {relacionados.map((p, i) => (
                <CardProduto key={p.id} produto={p} indice={i} onAdicionar={onAdicionar} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}