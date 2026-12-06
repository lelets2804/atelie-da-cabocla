import { useCallback, useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { EVENTO_NOVIDADE } from './avisos'
import { MessageCircle, Mail, Phone, Calendar, Store, Inbox } from 'lucide-react'
import { linkWhatsCliente, numeroPedido } from '../../lib/whatsapp'
import {
  listarCompras,
  atualizarStatusCompra,
  STATUS_COMPRA,
} from '../../services/compras'

const CORES = {
  aguardando: 'border-ouro/60 bg-ouro/15 text-ouro-claro',
  pago: 'border-emerald-400/50 bg-emerald-400/10 text-emerald-300',
  enviado: 'border-sky-400/50 bg-sky-400/10 text-sky-300',
  entregue: 'border-creme/30 bg-creme/10 text-creme/80',
  cancelado: 'border-terracota/60 bg-terracota/15 text-terracota',
}

const PAGAMENTO = { pix: 'Pix', cartao: 'Cartão de crédito' }

function formatarPreco(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

function formatarTelefone(d = '') {
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`
  return d || '—'
}

function linkWhats(c) {
  const texto =
    c.status === 'aguardando'
      ? `Olá, ${c.cliente.nome}! Aqui é do Ateliê da Cabocla, sobre a sua compra #${numeroPedido(c.id)}. Recebemos o seu pedido! Assim que o Pix for confirmado, combinamos a retirada.`
      : `Olá, ${c.cliente.nome}! Aqui é do Ateliê da Cabocla, sobre a sua compra #${numeroPedido(c.id)}. Vamos combinar a retirada?`
  return linkWhatsCliente(c.cliente.whatsapp || '', texto)
}

function CartaoCompra({ compra, onMudarStatus }) {
  const status = STATUS_COMPRA.find((s) => s.id === compra.status) || STATUS_COMPRA[0]
  const obs = compra.endereco?.observacao
  const enderecoAntigo = compra.endereco?.rua ? compra.endereco : null

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.4 }}
      className="rounded-sm border border-linha bg-ameixa/40 p-5 backdrop-blur sm:p-6"
    >
      {/* Topo */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="font-texto text-xs uppercase tracking-widest text-ouro/70">
            Compra #{numeroPedido(compra.id)}
          </p>
          <h3 className="font-elegante text-2xl font-semibold text-creme">
            {compra.cliente.nome}
          </h3>
        </div>
        <span className={`rounded-full border px-4 py-1 font-texto text-xs ${CORES[compra.status]}`}>
          {status.nome}
        </span>
      </div>

      {/* Contato */}
      <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2 font-texto text-xs text-creme/70">
        <span className="flex items-center gap-2">
          <Calendar className="h-3.5 w-3.5 text-ouro/70" />
          {new Date(compra.criadoEm).toLocaleString('pt-BR', {
            dateStyle: 'short',
            timeStyle: 'short',
          })}
        </span>
        <span className="flex items-center gap-2">
          <Phone className="h-3.5 w-3.5 text-ouro/70" />
          {formatarTelefone(compra.cliente.whatsapp)}
        </span>
        {compra.usuarioEmail && (
          <span className="flex items-center gap-2">
            <Mail className="h-3.5 w-3.5 text-ouro/70" />
            {compra.usuarioEmail}
          </span>
        )}
      </div>

      {/* Itens */}
      <ul className="mt-4 space-y-2 rounded-sm border border-linha bg-noite/50 p-4">
        {compra.itens.map((item, n) => (
          <li
            key={`${item.produtoId ?? 'x'}-${n}`}
            className="flex items-start justify-between gap-3 font-texto text-sm"
          >
            <span className="text-creme/85">
              {item.quantidade} × {item.nome}
              <span className="text-creme/45"> · {item.divisao}</span>
            </span>
            <span className="shrink-0 text-ouro-claro">
              {formatarPreco(item.preco * item.quantidade)}
            </span>
          </li>
        ))}
        <li className="flex items-center justify-between border-t border-linha pt-3">
          <span className="font-texto text-xs text-creme/60">
            {PAGAMENTO[compra.pagamento] || compra.pagamento} · retirada a combinar
          </span>
          <span className="font-titulo text-lg text-ouro-claro">
            {formatarPreco(compra.total)}
          </span>
        </li>
      </ul>

      {/* Retirada */}
      <p className="mt-4 flex items-start gap-2 font-texto text-sm text-creme/75">
        <Store className="mt-0.5 h-4 w-4 shrink-0 text-ouro/70" />
        <span>
          {enderecoAntigo
            ? `Endereço (compra antiga): ${enderecoAntigo.rua}, ${enderecoAntigo.numero} · ${enderecoAntigo.bairro} · ${enderecoAntigo.cidade}/${enderecoAntigo.estado}`
            : 'Retirada combinada pelo WhatsApp'}
          {obs && (
            <>
              <br />
              <span className="text-creme/55">Observação: {obs}</span>
            </>
          )}
        </span>
      </p>

      {/* Ações */}
      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <label className="flex items-center gap-3">
          <span className="font-texto text-xs uppercase tracking-widest text-ouro/70">
            Andamento
          </span>
          <select
            value={compra.status}
            onChange={(ev) => onMudarStatus(compra.id, ev.target.value)}
            className="rounded-sm border border-linha bg-noite/70 px-4 py-2 font-texto text-sm text-creme outline-none transition focus:border-ouro [&>option]:bg-noite"
          >
            {STATUS_COMPRA.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </select>
        </label>

        <motion.a
          href={linkWhats(compra)}
          target="_blank"
          rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-full bg-creme px-6 py-2.5 font-texto text-xs font-semibold uppercase tracking-[0.2em] text-noite"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
        >
          <MessageCircle className="h-4 w-4" />
          CHAMAR NO WHATSAPP
        </motion.a>
      </div>
    </motion.li>
  )
}

export default function AdminCompras() {
  const [compras, setCompras] = useState([])
  const [filtro, setFiltro] = useState('todos')
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')

  const carregar = useCallback(() => {
    return listarCompras()
      .then((lista) => {
        setCompras(lista)
        setErro('')
      })
      .catch(() => setErro('Não foi possível carregar as compras. Verifique a internet e recarregue a página.'))
      .finally(() => setCarregando(false))
  }, [])

  useEffect(() => {
    carregar()
    // Recarrega sozinho quando chega compra ou pedido novo
    window.addEventListener(EVENTO_NOVIDADE, carregar)
    return () => window.removeEventListener(EVENTO_NOVIDADE, carregar)
  }, [carregar])

  async function mudarStatus(id, status) {
    // Muda na tela na hora e confirma no banco
    setCompras((atual) => atual.map((c) => (c.id === id ? { ...c, status } : c)))
    try {
      await atualizarStatusCompra(id, status)
    } catch {
      setErro('Não foi possível mudar o status. Tente de novo.')
      carregar()
    }
  }

  const visiveis = filtro === 'todos' ? compras : compras.filter((c) => c.status === filtro)
  const quantos = (id) =>
    id === 'todos' ? compras.length : compras.filter((c) => c.status === id).length

  const filtros = [{ id: 'todos', nome: 'Todas' }, ...STATUS_COMPRA]

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <h1 className="font-elegante text-4xl font-medium text-creme">
        Compras
      </h1>
      <div className="mt-2 h-px w-24 bg-ouro" />

      {/* Filtros */}
      <div className="mt-8 flex flex-wrap gap-2">
        {filtros.map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltro(f.id)}
            className="relative rounded-full px-4 py-2 font-texto text-xs text-creme"
          >
            {filtro === f.id && (
              <motion.span
                layoutId="compra-filtro"
                className="absolute inset-0 rounded-full bg-creme"
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              />
            )}
            <span className={`relative z-10 ${filtro === f.id ? 'font-medium text-noite' : ''}`}>
              {f.nome} ({quantos(f.id)})
            </span>
          </button>
        ))}
      </div>

      {/* Lista */}
      {visiveis.length === 0 ? (
        <div className="mt-16 flex flex-col items-center gap-4 text-center">
          <motion.div
            className="text-ouro-claro"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          >
            <Inbox className="h-14 w-14" strokeWidth={1.2} />
          </motion.div>
          <p className="font-elegante text-2xl italic text-creme/70">
            {carregando
              ? 'Carregando...'
              : erro
              ? erro
              : compras.length === 0
              ? 'Nenhuma compra por enquanto.'
              : 'Nenhuma compra neste andamento.'}
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-5">
          <AnimatePresence mode="popLayout">
            {visiveis.map((c) => (
              <CartaoCompra key={c.id} compra={c} onMudarStatus={mudarStatus} />
            ))}
          </AnimatePresence>
        </ul>
      )}
    </motion.div>
  )
}