import { cn } from '@/83-pipeline-recursos-publicos/02-cn'
import { Link } from 'react-router-dom'

interface BackLinkProps {
  to: string
  /** Destino legible (ej. "Ajustes"): se lee "‹ Ajustes". */
  label: string
  /**
   * Primera línea de una página (`PageContainer`): margen propio compacto (12 px arriba desde `sm`
   * y 8 px abajo), igual que la fila de regreso de `ListToolbar`. Reemplaza el `space-y-*` del
   * contenedor, que en Tailwind 4 no tiene especificidad.
   */
  inPage?: boolean
}

/**
 * Regreso discreto al nivel anterior, en la esquina superior izquierda del contenido
 * (fuera de la Topbar). Las props extra (trazabilidad) van al enlace.
 */
export function BackLink({ to, label, inPage = false, ...rest }: BackLinkProps) {
  return (
    <Link
      to={to}
      title={`Volver a ${label}`}
      className={cn(
        // `flex` (no `inline-flex`): sin la línea de texto que añade altura en un contenedor de bloque.
        'flex items-center gap-1 -ml-1 px-1 py-0.5 rounded-md text-[11px] font-bold text-slate-400 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand/40 transition-colors w-fit',
        inPage && 'mb-2 sm:-mt-2',
      )}
      {...rest}
    >
      <i className="fa-solid fa-chevron-left text-[9px]" aria-hidden="true" />
      <span>
        <span className="sr-only">Volver a </span>
        {label}
      </span>
    </Link>
  )
}
