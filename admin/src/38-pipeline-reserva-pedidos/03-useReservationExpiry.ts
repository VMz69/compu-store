import { useEffect } from 'react'
import { toast } from '@/76-pipeline-avisos-globales/02-toast.store'
import { useSalesStore } from '../42-pipeline-persistencia-pedidos/00-director-persistencia-pedidos'

/** Cada cuánto se revisan las reservas vencidas mientras el panel está abierto. */
const SWEEP_MS = 60_000

/**
 * Barrido de reservas vencidas (regla de `lib/reservation.ts`): al abrir el panel y
 * cada minuto, los pedidos reservados cuya fecha límite pasó vuelven a "Registrado" y
 * su stock se libera. Se monta una sola vez en el layout del back office.
 *
 * El servidor es quien vence las reservas (L14: barrido al arrancar y cada 60 s, y vencimiento en línea);
 * este barrido solo refleja la misma regla en la caché del panel para no mostrar reservas ya vencidas.
 */
export function useReservationExpiry() {
  useEffect(() => {
    const sweep = () => {
      const expired = useSalesStore.getState().expireReservations()
      if (expired.length) {
        toast(`Reserva vencida: ${expired.join(', ')} volvió a Registrado y su stock se liberó.`, 'warning')
      }
    }
    sweep()
    const id = window.setInterval(sweep, SWEEP_MS)
    return () => window.clearInterval(id)
  }, [])
}
