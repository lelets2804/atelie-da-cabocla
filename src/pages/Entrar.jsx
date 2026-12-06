import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Mail, Lock, User, Phone } from 'lucide-react'
import { entrar, criarConta, pedirRecuperacaoDeSenha } from '../services/auth'

const estiloCampo = 'w-full rounded-xl border border-ouro/30 bg-noite/70 py-3 pl-12 pr-4 font-texto text-sm text-creme placeholder:text-creme/40 outline-none transition focus:border-ouro focus:shadow-[0_0_20px_rgba(212,162,76,0.25)]'

const VAZIO = { nome: '', whatsapp: '', email: '', senha: '', confirmar: '' }

function Campo({ Icone, ...props }) {
  return (
    <div className="relative">
      <Icone className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ouro/70" />
      <input className={estiloCampo} {...props} />
    </div>
  )
}

export default function Entrar() {
  const navigate = useNavigate()
  const local = useLocation()
  const destino = local.state?.de
  const aviso = local.state?.aviso

  const [modo, setModo] = useState(local.state?.modo || 'entrar')
  const [dados, setDados] = useState(VAZIO)
  const [erro, setErro] = useState('')
  const [enviando, setEnviando] = useState(false)
  const [aceito, setAceito] = useState(false)
  const [linkEnviado, setLinkEnviado] = useState(false)

  function mudar(nome, valor) {
    setDados((atual) => ({ ...atual, [nome]: valor }))
  }

  function trocarModo(novo) {
    setModo(novo)
    setErro('')
    setLinkEnviado(false)
  }

  async function aoEnviar(e) {
    e.preventDefault()
    setErro('')

    // Esqueci minha senha: só precisa do e-mail
    if (modo === 'recuperar') {
      if (!dados.email.includes('@') || !dados.email.includes('.')) {
        return setErro('Digite o e-mail da sua conta.')
      }
      setEnviando(true)
      try {
        const resultado = await pedirRecuperacaoDeSenha(dados.email)
        if (!resultado.ok) return setErro(resultado.erro)
        setLinkEnviado(true)
      } catch {
        setErro('Não foi possível conectar agora. Verifique sua internet e tente de novo.')
      } finally {
        setEnviando(false)
      }
      return
    }

    if (modo === 'criar') {
      if (!dados.nome.trim()) return setErro('Digite seu nome.')
      if (dados.whatsapp.replace(/\D/g, '').length < 10) {
        return setErro('Digite um WhatsApp válido, com DDD.')
      }
    }
    if (!dados.email.includes('@') || !dados.email.includes('.')) {
      return setErro('Digite um e-mail válido.')
    }
    if (modo === 'criar' && dados.senha.length < 6) {
      return setErro('A senha precisa ter pelo menos 6 caracteres.')
    }
    if (modo === 'criar' && dados.senha !== dados.confirmar) {
      return setErro('As senhas não conferem.')
    }
    if (modo === 'criar' && !aceito) {
      return setErro('Para criar a conta, aceite a Política de Privacidade.')
    }

    setEnviando(true)
    try {
      const resultado =
        modo === 'entrar'
          ? await entrar(dados.email, dados.senha)
          : await criarConta({
              nome: dados.nome.trim(),
              whatsapp: dados.whatsapp.replace(/\D/g, ''),
              email: dados.email,
              senha: dados.senha,
            })

      if (!resultado.ok) return setErro(resultado.erro)

      navigate(resultado.usuario.papel === 'admin' ? '/admin/compras' : destino || '/')
    } catch {
      setErro('Não foi possível conectar agora. Verifique sua internet e tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  return (
    <section className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[radial-gradient(ellipse_at_center,var(--color-musgo),var(--color-noite)_70%)] px-6 pb-20 pt-32">
      <motion.div className="absolute -left-20 top-10 h-72 w-72 rounded-full bg-verde-claro/30 blur-3xl" animate={{ x: [0, 60, 0], y: [0, 40, 0] }} transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }} />
      <motion.div className="absolute -right-20 bottom-10 h-80 w-80 rounded-full bg-ouro/20 blur-3xl" animate={{ x: [0, -60, 0], y: [0, -40, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }} />

      <motion.div className="relative w-full max-w-md rounded-3xl border border-ouro/30 bg-noite/70 p-8 shadow-2xl backdrop-blur-xl sm:p-10" initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
        <motion.svg viewBox="0 0 200 200" className="mx-auto h-16 w-16" fill="none" animate={{ rotate: 360 }} transition={{ duration: 30, repeat: Infinity, ease: 'linear' }}>
          <circle cx="100" cy="100" r="92" stroke="#d4a24c" strokeWidth="3" strokeDasharray="10 14" />
          <circle cx="100" cy="100" r="68" stroke="#f0d28a" strokeWidth="2.5" />
          {Array.from({ length: 8 }).map((_, i) => (
            <ellipse key={i} cx="100" cy="100" rx="68" ry="20" stroke="#d4a24c" strokeWidth="2.5" transform={`rotate(${i * 22.5} 100 100)`} />
          ))}
          <circle cx="100" cy="100" r="7" fill="#f0d28a" />
        </motion.svg>

        <h1 className="mt-5 text-center font-titulo text-2xl font-bold text-ouro-claro">{modo === 'entrar' ? 'Entrar' : modo === 'criar' ? 'Criar conta' : 'Recuperar senha'}</h1>
        <p className="mt-1 text-center font-elegante text-lg text-creme/70">{modo === 'entrar' ? 'Acompanhe seus pedidos e compre com facilidade' : modo === 'criar' ? 'Leva só um minutinho' : 'Enviamos um link para você criar uma nova senha'}</p>

        {aviso && (
          <motion.p className="mt-5 rounded-xl border border-ouro/30 bg-ouro/10 px-4 py-3 text-center font-texto text-sm text-ouro-claro" initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            {typeof aviso === 'string' ? aviso : 'Para continuar, entre ou crie a sua conta.'}
          </motion.p>
        )}

        {/* Abas */}
        {modo !== 'recuperar' && (
        <div className="mt-6 flex rounded-full border border-ouro/25 p-1">
          {[['entrar', 'Entrar'], ['criar', 'Criar conta']].map(([id, nome]) => (
            <button key={id} type="button" onClick={() => trocarModo(id)} className="relative flex-1 rounded-full py-2 font-texto text-sm">
              {modo === id && (
                <motion.span layoutId="aba-ativa" className="absolute inset-0 rounded-full bg-linear-to-r from-ouro to-ouro-claro" transition={{ type: 'spring', stiffness: 300, damping: 25 }} />
              )}
              <span className={`relative z-10 ${modo === id ? 'font-medium text-noite' : 'text-creme'}`}>{nome}</span>
            </button>
          ))}
        </div>
        )}

        <form onSubmit={aoEnviar} className="mt-6 space-y-4">
          <AnimatePresence initial={false}>
            {modo === 'criar' && (
              <motion.div key="extras" className="space-y-4 overflow-hidden" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <Campo Icone={User} placeholder="Seu nome" value={dados.nome} onChange={(e) => mudar('nome', e.target.value)} autoComplete="name" />
                <Campo Icone={Phone} placeholder="WhatsApp com DDD" value={dados.whatsapp} onChange={(e) => mudar('whatsapp', e.target.value)} inputMode="tel" autoComplete="tel" />
              </motion.div>
            )}
          </AnimatePresence>

          <Campo Icone={Mail} type="email" placeholder="E-mail" value={dados.email} onChange={(e) => mudar('email', e.target.value)} autoComplete="email" />
          {modo !== 'recuperar' && (
            <Campo Icone={Lock} type="password" placeholder="Senha" value={dados.senha} onChange={(e) => mudar('senha', e.target.value)} autoComplete={modo === 'entrar' ? 'current-password' : 'new-password'} />
          )}

          {modo === 'entrar' && (
            <div className="-mt-1 text-right">
              <button type="button" onClick={() => trocarModo('recuperar')} className="font-texto text-xs text-ouro-claro underline-offset-4 hover:underline">
                Esqueci minha senha
              </button>
            </div>
          )}

          <AnimatePresence initial={false}>
            {modo === 'criar' && (
              <motion.div key="confirmar" className="overflow-hidden" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <Campo Icone={Lock} type="password" placeholder="Confirmar senha" value={dados.confirmar} onChange={(e) => mudar('confirmar', e.target.value)} autoComplete="new-password" />
              </motion.div>
            )}
          </AnimatePresence>

          {modo === 'criar' && (
            <label className="flex cursor-pointer items-start gap-3 text-left font-texto text-xs leading-relaxed text-creme/70">
              <input
                type="checkbox"
                checked={aceito}
                onChange={(e) => setAceito(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#d4a24c]"
              />
              <span>
                Li e concordo com a{' '}
                <Link to="/privacidade" target="_blank" className="text-ouro-claro underline underline-offset-4">
                  Política de Privacidade
                </Link>
                .
              </span>
            </label>
          )}

          {linkEnviado && (
            <p className="rounded-xl border border-ouro/30 bg-ouro/10 px-4 py-3 text-center font-texto text-sm text-ouro-claro">
              Se existir uma conta com esse e-mail, enviamos o link para criar uma nova senha. Confira também a caixa de spam.
            </p>
          )}

          <AnimatePresence>
            {erro && (
              <motion.p className="text-center font-texto text-sm text-terracota" initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {erro}
              </motion.p>
            )}
          </AnimatePresence>

          <motion.button type="submit" disabled={enviando} className="w-full rounded-full bg-linear-to-r from-ouro to-ouro-claro py-4 font-titulo text-sm font-bold tracking-widest text-noite disabled:opacity-60" whileHover={{ scale: 1.03, boxShadow: '0 0 30px rgba(212,162,76,0.6)' }} whileTap={{ scale: 0.97 }}>
            {enviando ? 'AGUARDE...' : modo === 'entrar' ? 'ENTRAR' : modo === 'criar' ? 'CRIAR MINHA CONTA' : 'ENVIAR LINK'}
          </motion.button>
        </form>

        <p className="mt-5 text-center font-texto text-sm text-creme/60">
          {modo === 'entrar' ? 'Primeira vez aqui?' : modo === 'criar' ? 'Já tem conta?' : 'Lembrou da senha?'}{' '}
          <button type="button" onClick={() => trocarModo(modo === 'entrar' ? 'criar' : 'entrar')} className="text-ouro-claro underline-offset-4 hover:underline">
            {modo === 'entrar' ? 'Crie sua conta' : 'Entrar'}
          </button>
        </p>
      </motion.div>
    </section>
  )
}