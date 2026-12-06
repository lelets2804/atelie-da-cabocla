import { WHATSAPP } from '../config'

// Link para conversar com a loja no WhatsApp, já com a mensagem escrita
export function linkWhatsLoja(texto) {
  return `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`
}

// Link para a loja chamar a cliente (o número vem só com DDD + número)
export function linkWhatsCliente(digitos = '', texto = '') {
  const numero = digitos.length <= 11 ? `55${digitos}` : digitos
  return `https://wa.me/${numero}?text=${encodeURIComponent(texto)}`
}

export function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

// Número curto do pedido mostrado no site, no Pix e no WhatsApp
export function numeroPedido(id) {
  return String(id).slice(-5).toUpperCase()
}

// Mensagem que a cliente manda para a loja depois de comprar
export function mensagemCompra(compra) {
  const itens = compra.itens.map((i) => `• ${i.quantidade}× ${i.nome}`).join('\n')
  return (
    `Olá! Fiz a compra #${numeroPedido(compra.id)} no site do Ateliê da Cabocla.\n\n${itens}\n\n` +
    `Total: ${formatarPreco(compra.total)} (Pix)\n` +
    `Segue o comprovante do Pix. Como combinamos a retirada?`
  )
}