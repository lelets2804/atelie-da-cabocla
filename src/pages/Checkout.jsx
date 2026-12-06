import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { User, QrCode, Check, ShoppingBag, Store, MessageCircle } from 'lucide-react'
import { usuarioAtual } from '../services/auth'
import { criarCompra } from '../services/compras'
import PagamentoPix from '../components/PagamentoPix'
import { formatarPreco, linkWhatsLoja, mensagemCompra, numeroPedido } from '../lib/whatsapp'

const campo =
  'w-full rounded-sm border border-linha bg-noite/70 px-4 py-3 font-texto text-sm text-creme placeholder:text-creme/40 outline-none transition focus:border-ouro'

function Campo({ rotulo, children, className = '' }) {
  return (
    <label className={`block text-left ${className}`}>
      <span className="mb-2 block font-texto text-xs uppercase tracking-widest text-ouro/80">{rotulo}</span>
      {children}
    </label>
  )
}

function Titulo({ Icone, children }) {
  return (
    <h2 className="flex items-center gap-3 font-titulo text-lg text-ouro-claro">
      <Icone className="h-5 w-5" />
      {children}
    </h2>
  )
}

export default function Checkout({ itens, onFinalizada }) {
  const usuario = usuarioAtual()

  const [d, setD] = useState(() => ({
    nome: usuario?.nome || '',
    whatsapp: usuario?.whatsapp || '',
    observacao: '',
  }))
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [compraFeita, setCompraFeita] = useState(null)

  const total = itens.reduce((soma, i) => soma + i.produto.preco * i.quantidade, 0)
  const esgotados = itens.filter((i) => i.produto.disponivel === false)

  function mudar(nome, valor) {
    setD((atual) => ({ ...atual, [nome]: valor }))
  }

  async function confirmar(e) {
    e.preventDefault()
    setErro('')

    const whatsapp = d.whatsapp.replace(/\D/g, '')
    if (!d.nome.trim()) return setErro('Digite seu nome.')
    if (whatsapp.length < 10) return setErro('Digite um WhatsApp válido, com DDD.')
    if (esgotados.length > 0) return setErro('Tire da sacola as peças esgotadas para continuar.')

    setEnviando(true)
    try {
      // O preço NÃO vai daqui: o banco calcula o total pela tabela de produtos
      const compra = await criarCompra({
        cliente: { nome: d.nome.trim(), whatsapp },
        endereco: { observacao: d.observacao.trim() },
        pagamento: 'pix',
        itens: itens.map(({ produto, quantidade }) => ({ produtoId: produto.id, quantidade })),
      })
      onFinalizada()
      setCompraFeita(compra)
      window.scrollTo(0, 0)
    } catch (falha) {
      console.error('Erro ao criar a compra:', falha)
      // P0001 = mensagem escrita de propósito no banco para a cliente ler (ex.: "peça esgotada")
      setErro(
        falha?.code === 'P0001' && falha.message
          ? falha.message
          : 'Não foi possível confirmar agora. Tente de novo em instantes.'
      )
    } finally {
      setEnviando(false)
    }
  }

  /* ------------------------- Compra confirmada ------------------------ */
  if (compraFeita) {
    return (
      <section className="flex min-h-screen items-center justify-center px-6 pb-20 pt-32">
        <motion.div
          className="w-full max-w-2xl rounded-sm border border-linha bg-ameixa/40 p-6 text-center backdrop-blur sm:p-10"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
        >
          <motion.div
            className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-creme text-noite"
            initial={{ scale: 0, rotate: -90 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 12 }}
          >
            <Check className="h-10 w-10" strokeWidth={2.5} />
          </motion.div>

          <h1 className="mt-6 font-elegante text-4xl font-medium text-creme">Pedido recebido!</h1>
          <p className="mt-2 font-titulo text-sm text-ouro-claro">Pedido #{numeroPedido(compraFeita.id)}</p>
          <p className="mx-auto mt-4 max-w-lg font-elegante text-xl text-creme/85">
            Obrigada, {compraFeita.cliente.nome.split(' ')[0]}! Agora é só pagar com Pix e mandar o
            comprovante pelo WhatsApp. Por lá combinamos a retirada da sua peça.
          </p>

          <div className="mt-8">
            <PagamentoPix valor={compraFeita.total} numeroPedido={numeroPedido(compraFeita.id)} />
          </div>

          <motion.a
            href={linkWhatsLoja(mensagemCompra(compraFeita))}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-creme px-8 py-4 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-noite sm:w-auto"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <MessageCircle className="h-4 w-4" />
            Enviar comprovante no WhatsApp
          </motion.a>

          <div className="mt-6 flex flex-col items-center justify-center gap-x-8 gap-y-3 sm:flex-row">
            <Link to="/conta" className="font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/70 underline decoration-ouro/60 underline-offset-[6px] hover:text-creme">
              Ver minha conta
            </Link>
            <Link to="/produtos" className="font-texto text-xs font-semibold uppercase tracking-[0.2em] text-creme/70 underline decoration-ouro/60 underline-offset-[6px] hover:text-creme">
              Continuar comprando
            </Link>
          </div>
          <p className="mt-6 font-texto text-xs text-creme/45">
            O código do Pix também fica guardado em Minha conta, caso queira pagar depois.
          </p>
        </motion.div>
      </section>
    )
  }

  /* --------------------------- Sacola vazia -------------------------- */
  if (itens.length === 0) {
    return (
      <section className="flex min-h-screen items-center justify-center px-6 pb-20 pt-32">
        <div className="text-center">
          <motion.div className="mx-auto text-ouro-claro" animate={{ y: [0, -10, 0] }} transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}>
            <ShoppingBag className="mx-auto h-16 w-16" strokeWidth={1.2} />
          </motion.div>
          <p className="mt-4 font-elegante text-2xl italic text-creme/70">Sua sacola está vazia.</p>
          <Link to="/produtos" className="mt-6 inline-block rounded-full border border-ouro px-8 py-3 font-titulo text-xs tracking-widest text-ouro-claro transition hover:bg-ouro/20">
            VER PRODUTOS
          </Link>
        </div>
      </section>
    )
  }

  /* ------------------------------ Checkout ----------------------------- */
  return (
    <section className="relative px-6 pb-24 pt-32">
      <div className="mx-auto max-w-6xl">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="font-elegante text-lg italic text-ouro-claro">quase lá</p>
          <h1 className="font-elegante text-4xl font-medium text-creme sm:text-5xl">Finalizar compra</h1>
        </motion.div>

        <form onSubmit={confirmar} className="mt-10 grid gap-8 lg:grid-cols-[1fr_380px]">
          <div className="space-y-8">
            {/* Seus dados */}
            <motion.div className="rounded-sm border border-linha bg-ameixa/30 p-6 sm:p-8" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}>
              <Titulo Icone={User}>Seus dados</Titulo>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <Campo rotulo="Nome completo">
                  <input className={campo} value={d.nome} onChange={(e) => mudar('nome', e.target.value)} autoComplete="name" />
                </Campo>
                <Campo rotulo="WhatsApp">
                  <input className={campo} value={d.whatsapp} onChange={(e) => mudar('whatsapp', e.target.value)} placeholder="(11) 90000-0000" inputMode="tel" autoComplete="tel" />
                </Campo>
                <Campo rotulo="Observação (opcional)" className="sm:col-span-2">
                  <textarea
                    className={`${campo} min-h-24 resize-y`}
                    value={d.observacao}
                    onChange={(e) => mudar('observacao', e.target.value)}
                    maxLength={500}
                    placeholder="Algum detalhe sobre o pedido ou melhor dia/horário para retirar"
                  />
                </Campo>
              </div>
            </motion.div>

            {/* Retirada */}
            <motion.div className="rounded-sm border border-linha bg-ameixa/30 p-6 sm:p-8" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}>
              <Titulo Icone={Store}>Retirada</Titulo>
              <p className="mt-4 font-texto text-sm leading-relaxed text-creme/70">
                Por enquanto não fazemos envio pelos Correios. A peça é <strong className="text-creme">retirada pessoalmente</strong>,
                e o dia, o horário e o local são combinados com você pelo WhatsApp depois da compra.
              </p>
            </motion.div>

            {/* Pagamento */}
            <motion.div className="rounded-sm border border-linha bg-ameixa/30 p-6 sm:p-8" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}>
              <Titulo Icone={QrCode}>Pagamento</Titulo>
              <div className="mt-5 flex items-center gap-4 rounded-sm border border-ouro bg-ouro/10 p-5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-ouro text-ouro-claro">
                  <QrCode className="h-6 w-6" strokeWidth={1.5} />
                </div>
                <div>
                  <p className="font-titulo text-sm text-creme">Pix</p>
                  <p className="font-texto text-xs text-creme/60">O QR Code e o Pix Copia e Cola aparecem assim que você confirmar.</p>
                </div>
              </div>
              <p className="mt-4 font-texto text-xs text-creme/45">
                Ao confirmar, você concorda com o uso dos seus dados para processar o pedido, conforme a{' '}
                <Link to="/privacidade" className="text-ouro-claro underline underline-offset-4">Política de Privacidade</Link>.
              </p>
              <p className="mt-2 font-texto text-xs text-creme/45">
                Ao confirmar, você concorda com o uso dos seus dados para processar o pedido,
                conforme a{' '}
                <Link to="/privacidade" className="text-ouro-claro underline underline-offset-4">
                  Política de Privacidade
                </Link>
                .
              </p>
            </motion.div>
          </div>

          {/* Resumo */}
          <motion.aside className="h-fit rounded-sm border border-linha bg-noite/70 p-6 backdrop-blur lg:sticky lg:top-28" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.3 }}>
            <Titulo Icone={ShoppingBag}>Resumo</Titulo>

            <ul className="mt-5 space-y-3">
              {itens.map(({ produto, quantidade }) => (
                <li key={produto.id} className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-elegante text-lg leading-tight text-creme">{produto.nome}</p>
                    <p className="font-texto text-xs text-creme/50">
                      {quantidade} × {formatarPreco(produto.preco)}
                      {produto.disponivel === false && <span className="ml-2 text-terracota">esgotada</span>}
                    </p>
                  </div>
                  <p className="shrink-0 font-texto text-sm text-ouro-claro">{formatarPreco(produto.preco * quantidade)}</p>
                </li>
              ))}
            </ul>

            <div className="my-5 h-px bg-ouro/20" />

            <div className="flex justify-between font-texto text-sm text-creme/70">
              <span>Retirada</span>
              <span>Combinada no WhatsApp</span>
            </div>
            <div className="mt-4 flex items-center justify-between">
              <span className="font-texto text-sm text-creme">Total</span>
              <span className="font-titulo text-2xl text-ouro-claro">{formatarPreco(total)}</span>
            </div>

            <AnimatePresence>
              {erro && (
                <motion.p className="mt-4 font-texto text-sm text-terracota" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                  {erro}
                </motion.p>
              )}
            </AnimatePresence>

            <motion.button
              type="submit"
              disabled={enviando}
              className="mt-6 w-full rounded-full bg-creme py-4 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-noite disabled:opacity-60"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
            >
              {enviando ? 'CONFIRMANDO...' : 'CONFIRMAR E PAGAR COM PIX'}
            </motion.button>
          </motion.aside>
        </form>
      </div>
    </section>
  )
}