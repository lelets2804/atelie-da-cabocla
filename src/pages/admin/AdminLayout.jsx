import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { ClipboardList, ShoppingBag, Package, Tags, LogOut, Store, BellRing, X } from 'lucide-react'
import { sair } from '../../services/auth'
import LogoGiratorio from '../../components/LogoGiratorio'
import { contarComprasPendentes } from '../../services/compras'
import { contarPedidosNovos } from '../../services/pedidos'
import { escutarNovidades, tocarAviso, notificarNavegador, EVENTO_NOVIDADE } from './avisos'
import { formatarPreco, numeroPedido } from '../../lib/whatsapp'

const ITENS = [
  { to: '/admin/compras', nome: 'Compras', Icone: ShoppingBag },
  { to: '/admin/pedidos', nome: 'Pedidos personalizados', Icone: ClipboardList },
  { to: '/admin/produtos', nome: 'Produtos', Icone: Package },
  { to: '/admin/categorias', nome: 'Categorias', Icone: Tags },
]

export default function AdminLayout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [pendentes, setPendentes] = useState({ '/admin/compras': 0, '/admin/pedidos': 0 })
  const [avisos, setAvisos] = useState([])
  const [permissao, setPermissao] = useState(() => ('Notification' in window ? Notification.permission : 'indisponivel'))
  const [versao, setVersao] = useState(0)

  // Compras e pedidos novos chegam na hora, com som, notificação e aviso na tela
  useEffect(() => {
    return escutarNovidades(({ tipo, dados }) => {
      const aviso =
        tipo === 'compra'
          ? { id: `c${dados.id}`, para: '/admin/compras', titulo: `Nova compra #${numeroPedido(dados.id)}`, texto: `${dados.cliente_nome}${Number(dados.total) > 0 ? ` · ${formatarPreco(dados.total)}` : ''}` }
          : { id: `p${dados.id}`, para: '/admin/pedidos', titulo: `Novo pedido personalizado #${numeroPedido(dados.id)}`, texto: dados.nome }
      setAvisos((lista) => [aviso, ...lista.filter((a) => a.id !== aviso.id)].slice(0, 4))
      tocarAviso()
      notificarNavegador(aviso.titulo, aviso.texto)
      setVersao((v) => v + 1)
      // a compra é gravada em duas etapas (itens e total); espera um instante e recarrega
      setTimeout(() => window.dispatchEvent(new Event(EVENTO_NOVIDADE)), 1500)
    })
  }, [])

  // Número de pendências também aparece no título da aba
  useEffect(() => {
    const total = pendentes['/admin/compras'] + pendentes['/admin/pedidos']
    document.title = `${total > 0 ? `(${total}) ` : ''}Painel · Ateliê da Cabocla`
  }, [pendentes, pathname])

  async function ativarNotificacoes() {
    if (!('Notification' in window)) return
    const resposta = await Notification.requestPermission()
    setPermissao(resposta)
  }

  // Aviso no menu: compras esperando pagamento e pedidos personalizados ainda não vistos.
  // Atualiza ao trocar de aba e a cada minuto.
  useEffect(() => {
    let ativo = true
    function atualizar() {
      Promise.all([contarComprasPendentes(), contarPedidosNovos()])
        .then(([compras, pedidos]) => {
          if (ativo) setPendentes({ '/admin/compras': compras, '/admin/pedidos': pedidos })
        })
        .catch(() => {})
    }
    atualizar()
    const relogio = setInterval(atualizar, 60000)
    return () => {
      ativo = false
      clearInterval(relogio)
    }
  }, [pathname, versao])

  function aoSair() {
    sair()
    navigate('/entrar')
  }

  return (
    <div className="min-h-screen bg-noite text-creme lg:flex">
      <aside className="border-b border-ouro/20 bg-musgo/30 lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-72 lg:shrink-0 lg:flex-col lg:border-b-0 lg:border-r">
        {/* Topo: logo (e botões no celular) */}
        <div className="flex items-center justify-between px-5 py-4 lg:py-8">
          <div className="flex items-center gap-3">
            <LogoGiratorio />
            <div>
              <p className="bg-linear-to-b from-ouro-claro to-ouro bg-clip-text font-titulo text-base font-bold text-transparent">Ateliê da Cabocla</p>
              <p className="font-texto text-xs text-creme/50">Painel administrativo</p>
            </div>
          </div>

          <div className="flex items-center gap-1 lg:hidden">
            <Link to="/" className="p-2 text-ouro-claro" aria-label="Ver loja">
              <Store className="h-5 w-5" />
            </Link>
            <button onClick={aoSair} className="p-2 text-ouro-claro" aria-label="Sair">
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Menu */}
        <nav className="flex gap-2 overflow-x-auto px-4 pb-4 scrollbar-none [&::-webkit-scrollbar]:hidden lg:flex-1 lg:flex-col lg:overflow-visible lg:pb-0">
          {ITENS.map(({ to, nome, Icone }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `relative shrink-0 rounded-xl px-4 py-3 font-texto text-sm transition-colors ${isActive ? 'text-ouro-claro' : 'text-creme/70 hover:text-creme'}`}>
              {({ isActive }) => (
                <>
                  {isActive && (
                    <motion.span layoutId="admin-menu-ativo" className="absolute inset-0 rounded-xl border border-ouro/40 bg-ouro/15" transition={{ type: 'spring', stiffness: 300, damping: 28 }} />
                  )}
                  <span className="relative flex items-center gap-3 whitespace-nowrap">
                    <Icone className="h-4 w-4" />
                    {nome}
                    {pendentes[to] > 0 && (
                      <span className="ml-1 rounded-full bg-terracota px-2 py-0.5 font-texto text-[11px] font-semibold leading-none text-creme" title="Aguardando você">
                        {pendentes[to]}
                      </span>
                    )}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Rodapé do menu (computador) */}
        <div className="hidden space-y-1 border-t border-ouro/20 p-4 lg:block">
          <Link to="/" className="flex items-center gap-3 rounded-xl px-4 py-3 font-texto text-sm text-creme/70 transition hover:bg-ouro/10 hover:text-creme">
            <Store className="h-4 w-4" />
            Ver a loja
          </Link>
          <button onClick={aoSair} className="flex w-full items-center gap-3 rounded-xl px-4 py-3 font-texto text-sm text-creme/70 transition hover:bg-terracota/20 hover:text-creme">
            <LogOut className="h-4 w-4" />
            Sair
          </button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-5 sm:p-8 lg:p-10">
        {permissao === 'default' && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-sm border border-ouro/30 bg-ouro/10 px-4 py-3">
            <p className="flex items-center gap-2 font-texto text-sm text-ouro-claro">
              <BellRing className="h-4 w-4" />
              Quer receber um aviso no computador/celular quando chegar compra ou pedido?
            </p>
            <button onClick={ativarNotificacoes} className="rounded-full bg-creme px-4 py-1.5 font-texto text-xs font-semibold uppercase tracking-[0.15em] text-noite">
              Ativar avisos
            </button>
          </div>
        )}
        <Outlet />
      </main>

      {/* Avisos que chegam em tempo real */}
      <div className="pointer-events-none fixed bottom-4 right-4 z-50 flex w-[min(92vw,22rem)] flex-col gap-3">
        <AnimatePresence>
          {avisos.map((a) => (
            <motion.div
              key={a.id}
              layout
              initial={{ opacity: 0, x: 60 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 60 }}
              className="pointer-events-auto flex items-start gap-3 rounded-sm border border-ouro/40 bg-musgo p-4 shadow-2xl shadow-black/50"
            >
              <BellRing className="mt-0.5 h-5 w-5 shrink-0 text-ouro-claro" />
              <Link to={a.para} onClick={() => setAvisos((l) => l.filter((x) => x.id !== a.id))} className="min-w-0 flex-1">
                <p className="font-texto text-sm font-semibold text-creme">{a.titulo}</p>
                <p className="truncate font-texto text-xs text-creme/60">{a.texto}</p>
              </Link>
              <button onClick={() => setAvisos((l) => l.filter((x) => x.id !== a.id))} className="text-creme/50 hover:text-creme" aria-label="Fechar aviso">
                <X className="h-4 w-4" />
              </button>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}