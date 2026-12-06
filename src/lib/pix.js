// Gera o código "Pix Copia e Cola" (padrão BR Code do Banco Central).
// O mesmo texto vira o QR Code. Não precisa de banco nem de API: o app do banco
// da cliente lê a chave, o valor e o número do pedido direto do código.
import { PIX_CHAVE, PIX_NOME, PIX_CIDADE } from '../config'

function campo(id, valor) {
  return `${id}${String(valor.length).padStart(2, '0')}${valor}`
}

// Tira acentos e caracteres que o padrão não aceita
function limpar(texto, maximo) {
  return texto
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Za-z0-9 ]/g, '')
    .trim()
    .slice(0, maximo)
}

// CRC16-CCITT (polinômio 0x1021, início 0xFFFF), exigido no fim do código
function crc16(texto) {
  let crc = 0xffff
  for (let i = 0; i < texto.length; i++) {
    crc ^= texto.charCodeAt(i) << 8
    for (let b = 0; b < 8; b++) {
      crc = crc & 0x8000 ? (crc << 1) ^ 0x1021 : crc << 1
      crc &= 0xffff
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0')
}

// valor em reais (número) e um identificador do pedido (só letras e números, até 25)
export function gerarPixCopiaECola({ valor, identificador = '***' }) {
  const txid = limpar(String(identificador), 25).replace(/ /g, '') || '***'

  const contaRecebedora = campo('00', 'br.gov.bcb.pix') + campo('01', PIX_CHAVE.trim())

  const semCrc =
    campo('00', '01') +
    campo('26', contaRecebedora) +
    campo('52', '0000') +
    campo('53', '986') +
    (valor > 0 ? campo('54', valor.toFixed(2)) : '') +
    campo('58', 'BR') +
    campo('59', limpar(PIX_NOME, 25) || 'ATELIE DA CABOCLA') +
    campo('60', limpar(PIX_CIDADE, 15) || 'SAO PAULO') +
    campo('62', campo('05', txid)) +
    '6304'

  return semCrc + crc16(semCrc)
}