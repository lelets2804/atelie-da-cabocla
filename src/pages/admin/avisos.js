import { supabase } from '../../lib/supabase'

// Escuta compras e pedidos personalizados novos em tempo real (Supabase Realtime).
// Só a administradora recebe: o banco aplica as mesmas regras de segurança das tabelas.
export function escutarNovidades(aoChegar) {
  const canal = supabase
    .channel('avisos-admin')
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'compras' }, (e) =>
      aoChegar({ tipo: 'compra', dados: e.new })
    )
    .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'pedidos_personalizados' }, (e) =>
      aoChegar({ tipo: 'pedido', dados: e.new })
    )
    .subscribe()

  return () => {
    supabase.removeChannel(canal)
  }
}

// "Plim" curtinho, sem precisar de arquivo de áudio
export function tocarAviso() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    ;[880, 1320].forEach((freq, i) => {
      const osc = ctx.createOscillator()
      const vol = ctx.createGain()
      osc.frequency.value = freq
      osc.type = 'sine'
      const inicio = ctx.currentTime + i * 0.18
      vol.gain.setValueAtTime(0.0001, inicio)
      vol.gain.exponentialRampToValueAtTime(0.25, inicio + 0.02)
      vol.gain.exponentialRampToValueAtTime(0.0001, inicio + 0.5)
      osc.connect(vol).connect(ctx.destination)
      osc.start(inicio)
      osc.stop(inicio + 0.55)
    })
    setTimeout(() => ctx.close(), 1500)
  } catch {
    // sem som, sem problema
  }
}

export function notificarNavegador(titulo, corpo) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  try {
    new Notification(titulo, { body: corpo, icon: '/favicon.svg', tag: titulo })
  } catch {
    // alguns celulares só permitem notificação por service worker
  }
}

// Avisa as telas abertas (Compras/Pedidos) para recarregarem a lista
export const EVENTO_NOVIDADE = 'atelie:novidade'