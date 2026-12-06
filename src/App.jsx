import { lazy, Suspense, useEffect, useState } from 'react'
import { Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom'
import Navbar from './components/Navbar'
import Rodape from './components/Rodape'
import Carrinho from './components/Carrinho'
import RotaCliente from './components/RotaCliente'
import Home from './pages/Home'
import RotaProtegida from './pages/admin/RotaProtegida'
import { usuarioAtual, sair } from './services/auth'
import { PRODUTOS } from './data/produtos'
import { usePagina } from './lib/pagina'

// Cada página só é baixada quando alguém abre (o site inicial fica bem mais leve).
// O painel administrativo inteiro fica separado: quem não é admin nunca o recebe.
const Produtos = lazy(() => import('./pages/Produtos'))
const Produto = lazy(() => import('./pages/Produto'))
const Entrar = lazy(() => import('./pages/Entrar'))
const Conta = lazy(() => import('./pages/Conta'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Privacidade = lazy(() => import('./pages/Privacidade'))
const RedefinirSenha = lazy(() => import('./pages/RedefinirSenha'))
const NaoEncontrada = lazy(() => import('./pages/NaoEncontrada'))
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'))
const AdminCompras = lazy(() => import('./pages/admin/AdminCompras'))
const AdminPedidos = lazy(() => import('./pages/admin/AdminPedidos'))
const AdminProdutos = lazy(() => import('./pages/admin/AdminProdutos'))
const AdminCategorias = lazy(() => import('./pages/admin/AdminCategorias'))

function Carregando() {
  return (
    <div className="flex min-h-screen items-center justify-center" aria-label="Carregando">
      <span className="h-8 w-8 animate-spin rounded-full border border-ouro/30 border-t-ouro" />
    </div>
  )
}

// Título da aba nas páginas fixas
const TITULOS = {
  '/produtos': 'Catálogo',
  '/entrar': 'Entrar',
  '/conta': 'Minha conta',
  '/checkout': 'Finalizar compra',
  '/privacidade': 'Política de Privacidade',
  '/redefinir-senha': 'Nova senha',
}

// Ao trocar de página, volta ao topo (ou desce até a seção do link, como #sobre)
function RolarParaOLocal() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    // Ignora o "#" que o link de confirmação de e-mail traz (não é uma seção da página)
    if (hash && !hash.includes('=')) {
      let elemento = null
      try {
        elemento = document.querySelector(hash)
      } catch {
        elemento = null
      }
      if (elemento) {
        setTimeout(() => elemento.scrollIntoView({ behavior: 'smooth' }), 50)
        return
      }
    }
    window.scrollTo(0, 0)
  }, [pathname, hash])

  return null
}

export default function App() {
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const usuario = usuarioAtual()
  const [, atualizar] = useState(0)

  const [itens, setItens] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('carrinho')) || []
    } catch {
      return []
    }
  })
  const [carrinhoAberto, setCarrinhoAberto] = useState(false)

  usePagina(TITULOS[pathname], undefined, !(pathname in TITULOS || pathname === '/'))

  useEffect(() => {
    localStorage.setItem('carrinho', JSON.stringify(itens))
  }, [itens])

  function aoSair() {
    sair()
    setCarrinhoAberto(false)
    atualizar((n) => n + 1)
    // Se estiver numa página que exige login, volta para o início
    if (['/conta', '/checkout'].includes(pathname)) navigate('/')
  }

  // A sacola abre para qualquer pessoa; o login só é pedido ao finalizar a compra
  function abrirCarrinho() {
    setCarrinhoAberto(true)
  }

  function adicionar(produto) {
    setItens((atual) => {
      const existe = atual.find((i) => i.produto.id === produto.id)
      if (existe) {
        return atual.map((i) =>
          i.produto.id === produto.id ? { ...i, quantidade: i.quantidade + 1 } : i
        )
      }
      return [...atual, { produto, quantidade: 1 }]
    })
  }

  function alterarQuantidade(id, mudanca) {
    setItens((atual) =>
      atual
        .map((i) => (i.produto.id === id ? { ...i, quantidade: i.quantidade + mudanca } : i))
        .filter((i) => i.quantidade > 0)
    )
  }

  function remover(id) {
    setItens((atual) => atual.filter((i) => i.produto.id !== id))
  }

  // A sacola fica salva no navegador, então o preço guardado pode estar velho (ou a peça pode
  // ter sido apagada). Mostramos sempre o dado atual do catálogo. Quem manda no preço de
  // verdade é o banco, na hora da compra.
  const itensAtuais =
    PRODUTOS.length === 0
      ? itens
      : itens.flatMap((i) => {
          const atual = PRODUTOS.find((p) => p.id === i.produto.id)
          return atual ? [{ ...i, produto: atual }] : []
        })

  const totalItens = itensAtuais.reduce((soma, i) => soma + i.quantidade, 0)

  // Área do administrador: sem menu, rodapé nem carrinho da loja
  if (pathname.startsWith('/admin')) {
    return (
      <>
        <RolarParaOLocal />
        <Suspense fallback={<Carregando />}>
        <Routes>
          <Route path="/admin/login" element={<Navigate to="/entrar" replace />} />
          <Route
            path="/admin"
            element={
              <RotaProtegida>
                <AdminLayout />
              </RotaProtegida>
            }
          >
            <Route index element={<Navigate to="compras" replace />} />
            <Route path="compras" element={<AdminCompras />} />
            <Route path="pedidos" element={<AdminPedidos />} />
            <Route path="produtos" element={<AdminProdutos />} />
            <Route path="categorias" element={<AdminCategorias />} />
          </Route>
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
        </Suspense>
      </>
    )
  }

  // Loja
  return (
    <>
      <RolarParaOLocal />
      <Navbar
        quantidadeCarrinho={totalItens}
        onAbrirCarrinho={abrirCarrinho}
        usuario={usuario}
        onSair={aoSair}
      />
      <main>
        <Suspense fallback={<Carregando />}>
        <Routes>
          <Route path="/" element={<Home onAdicionar={adicionar} />} />
          <Route path="/produtos" element={<Produtos onAdicionar={adicionar} />} />
          <Route path="/produto/:id" element={<Produto onAdicionar={adicionar} />} />
          <Route
            path="/conta"
            element={
              <RotaCliente>
                <Conta />
              </RotaCliente>
            }
          />
          <Route
            path="/checkout"
            element={
              <RotaCliente aviso="Para finalizar a compra, entre ou crie sua conta. Sua sacola continua guardada.">
                <Checkout itens={itensAtuais} onFinalizada={() => setItens([])} />
              </RotaCliente>
            }
          />
          <Route path="/entrar" element={<Entrar />} />
          <Route path="/redefinir-senha" element={<RedefinirSenha />} />
          <Route path="/privacidade" element={<Privacidade />} />
          <Route path="*" element={<NaoEncontrada />} />
        </Routes>
        </Suspense>
      </main>
      <Rodape />
      <Carrinho
        aberto={carrinhoAberto}
        onFechar={() => setCarrinhoAberto(false)}
        itens={itensAtuais}
        onAlterar={alterarQuantidade}
        onRemover={remover}
      />
    </>
  )
}