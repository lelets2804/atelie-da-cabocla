import { useEffect } from 'react'
import { NOME_LOJA } from '../config'

const DESCRICAO_PADRAO =
  'Ateliê da Cabocla: guias, brajás, pulseiras e peças personalizadas feitas à mão, com fé e respeito à tradição.'

function meta(nome, valor) {
  const el = document.querySelector(`meta[name="${nome}"]`)
  if (el) el.setAttribute('content', valor)
}

// Muda o título da aba e a descrição (usados pelo Google) a cada página
// (ignorar = true: deixa a própria página cuidar do título)
export function usePagina(titulo, descricao, ignorar = false) {
  useEffect(() => {
    if (ignorar) return
    document.title = titulo ? `${titulo} · ${NOME_LOJA}` : `${NOME_LOJA} · Artigos religiosos feitos à mão`
    meta('description', descricao || DESCRICAO_PADRAO)
  }, [titulo, descricao, ignorar])
}