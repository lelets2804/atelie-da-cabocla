import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Lock } from 'lucide-react'
import { EMAIL_CONTATO, NOME_LOJA, POLITICA_ATUALIZADA_EM, RESPONSAVEL, DOCUMENTO } from '../config'

export default function Privacidade() {
  return (
    <section className="relative px-6 pb-24 pt-32">
      <motion.article
        className="mx-auto max-w-3xl rounded-sm border border-linha bg-ameixa/30 p-6 sm:p-10"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="flex items-center gap-3 text-ouro-claro">
          <Lock className="h-6 w-6" />
          <h1 className="font-elegante text-3xl sm:text-4xl">Política de Privacidade</h1>
        </div>
        <p className="mt-6 font-texto text-sm text-creme/70">Atualizada em {POLITICA_ATUALIZADA_EM}.</p>

        <div className="mt-8 space-y-6 font-elegante text-lg leading-relaxed text-creme/85">
          <p>
            Esta política explica como o {NOME_LOJA}, de responsabilidade de {RESPONSAVEL}
            {DOCUMENTO ? ` (${DOCUMENTO})` : ''}, usa os dados informados por quem navega e compra no site.
          </p>
          <p>
            <strong className="text-creme">Quais dados coletamos:</strong> nome, e-mail e WhatsApp, informados ao criar a conta;
            os itens de cada compra e as observações que você escrever; e a descrição dos pedidos personalizados.
            Não pedimos endereço, porque as peças são retiradas pessoalmente.
          </p>
          <p>
            <strong className="text-creme">Para que usamos:</strong> criar e manter sua conta, registrar suas compras e pedidos,
            falar com você pelo WhatsApp ou e-mail sobre o pagamento e a retirada, e mostrar o andamento em Minha conta.
          </p>
          <p>
            <strong className="text-creme">Pagamento:</strong> é feito por Pix, direto no aplicativo do seu banco.
            O site não recebe nem guarda dados bancários ou de cartão.
          </p>
          <p>
            <strong className="text-creme">Com quem compartilhamos:</strong> os dados não são vendidos nem cedidos a terceiros.
            Eles ficam guardados em serviços de hospedagem e banco de dados (Supabase e Vercel), que os processam apenas para o site funcionar.
          </p>
          <p>
            <strong className="text-creme">Seus direitos (LGPD):</strong> você pode pedir acesso, correção ou exclusão dos seus dados
            a qualquer momento pelo e-mail <a href={`mailto:${EMAIL_CONTATO}`} className="text-ouro-claro underline underline-offset-4">{EMAIL_CONTATO}</a>.
          </p>
          <p>Ao usar o site e confirmar uma compra, você concorda com o uso dos dados necessários para concluir o seu pedido, como descrito aqui.</p>
        </div>

        <Link to="/" className="mt-10 inline-block rounded-full border border-ouro px-8 py-3 font-texto text-xs font-semibold uppercase tracking-widest text-ouro-claro">
          Voltar para a loja
        </Link>
      </motion.article>
    </section>
  )
}