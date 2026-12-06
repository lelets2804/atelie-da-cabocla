// Descrição automática de uma peça, montada a partir do tipo, da linha e do orixá/entidade.
// Aparece quando a vendedora ainda não escreveu a dela. No painel, o botão
// "Sugerir descrição" coloca este texto no campo para ela editar à vontade.

const SOBRE_TIPO = {
  guia: 'Guia feita à mão, conta por conta, com fio resistente e acabamento cuidadoso, pronta para acompanhar você nos trabalhos e no dia a dia.',
  braja: 'Brajá montado à mão, com as contas trançadas uma a uma e acabamento firme, feito para durar e ser usado com orgulho.',
  pulseira: 'Pulseira feita à mão, delicada e resistente, para levar a sua proteção junto de você em todos os momentos.',
}

function chave(texto = '') {
  return texto.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')
}

export function descricaoPadrao({ tipo = '', linha = '', divisao = '' } = {}) {
  const t = chave(tipo)
  const base =
    (t.startsWith('guia') && SOBRE_TIPO.guia) ||
    (t.startsWith('braja') && SOBRE_TIPO.braja) ||
    (t.startsWith('pulseira') && SOBRE_TIPO.pulseira) ||
    'Peça feita à mão no Ateliê da Cabocla, com cuidado em cada detalhe.'

  const homenagem = divisao
    ? chave(linha).startsWith('orix')
      ? ` As cores e as contas foram escolhidas em respeito aos fundamentos de ${divisao}.`
      : ` As cores e as contas foram escolhidas em respeito aos fundamentos da linha de ${divisao}.`
    : ''

  return (
    base +
    homenagem +
    ' Por ser artesanal, cada peça é única e pode ter pequenas variações em relação à foto.' +
    ' Se quiser ajustar tamanho, cores ou firmas, fale com a gente pelo WhatsApp.'
  )
}

// Texto que a loja mostra: o da vendedora, ou o automático se ela ainda não escreveu
export function descricaoDoProduto(produto) {
  return produto.descricao?.trim() || descricaoPadrao(produto)
}