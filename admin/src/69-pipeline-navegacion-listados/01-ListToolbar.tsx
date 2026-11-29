import type { ReactNode } from 'react'
import { tracer } from '@/00-trazabilidad'

const t = tracer('ListToolbar', 'src/69-pipeline-navegacion-listados/01-ListToolbar.tsx')

interface ListToolbarProps {
  /** Regreso discreto (`BackLink`) en la fila superior, antes de la ubicación. */
  back?: ReactNode
  /**
   * Ubicación dentro de la vista (ej. ['Ofertas', 'Vigentes']). Se muestra en esta barra,
   * no en la Topbar: la Topbar conserva solo el título de la vista.
   */
  context?: string[]
  /** Selector de área (`SegmentedTabs`), si la vista tiene áreas. */
  tabs?: ReactNode
  /** Filtros adicionales (selects), a la izquierda junto a las áreas. */
  filters?: ReactNode
  /** Información o controles auxiliares (conteo, vista cuadrícula/tabla, acción en lote). */
  aside?: ReactNode
  /** Buscador en tiempo real (`LiveSearch`): SIEMPRE a la derecha. */
  search: ReactNode
  /** Acción principal de la vista: al final de la fila (el buscador queda justo antes). */
  action?: ReactNode
  /** Id de trazabilidad de la barra (ej. "sales.toolbar"). */
  traceId: string
  /**
   * Variante de dos filas (Productos): arriba el buscador expandido con filtros, auxiliar y acción;
   * abajo las áreas a todo el ancho (el `SegmentedTabs` recibe `w-full justify-center-safe`).
   * Útil cuando hay muchas áreas (una por categoría) y no caben junto a los filtros.
   */
  tabsRow?: boolean
}

/**
 * Barra superior de TODAS las vistas de listado (misma disposición y orden):
 *
 *   ‹ Volver · Vista › Área                               (fila superior, opcional)
 *   [Áreas] [Filtros] ·········· [Auxiliar] [Buscador] [Acción principal]
 *
 * El buscador siempre va a la derecha: es el último elemento de la fila, salvo que
 * exista una acción principal, que entonces cierra la fila.
 *
 * Responsive por ancho de la propia barra (container query `@container`, no del viewport,
 * porque el ancho útil depende de la barra lateral): por debajo de `@4xl` (56rem) se apila
 * en filas de ancho completo —áreas y filtros (los filtros se reparten el ancho) y, debajo,
 * buscador a todo el ancho con el auxiliar y la acción—; desde `@4xl`, una sola fila.
 */
export function ListToolbar({ back, context, tabs, filters, aside, search, action, traceId, tabsRow = false }: ListToolbarProps) {
  return (
    <div
      className="@container px-3 sm:px-5 py-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 flex flex-wrap items-center gap-x-3 gap-y-2"
      {...t(traceId)}
    >
      {(back || (context && context.length > 0)) && (
        <div className="basis-full flex items-center gap-3">
          {back}
          {context && context.length > 0 && (
            <nav aria-label="Ubicación" className="flex items-center gap-1.5 text-[10px] font-bold text-slate-400" {...t(`${traceId}.context`)}>
              {context.map((label, i) => (
                <span key={label} className="flex items-center gap-1.5">
                  {i > 0 && <i className="fa-solid fa-chevron-right text-[8px]" aria-hidden="true" />}
                  <span className={i === context.length - 1 ? 'text-slate-600 dark:text-slate-300' : undefined} aria-current={i === context.length - 1 ? 'location' : undefined}>
                    {label}
                  </span>
                </span>
              ))}
            </nav>
          )}
        </div>
      )}
      {tabsRow ? (
        <>
          <div className="basis-full flex flex-wrap items-center justify-end gap-2 min-w-0">
            <div className="basis-full @2xl:basis-0 grow min-w-0">{search}</div>
            {filters}
            {aside && <div className="flex items-center gap-2 shrink-0">{aside}</div>}
            {action && <div className="shrink-0">{action}</div>}
          </div>
          {tabs && <div className="basis-full min-w-0">{tabs}</div>}
        </>
      ) : (
        <>
          {(tabs || filters) && (
            <div className="flex flex-wrap items-center gap-2 w-full @4xl:w-auto min-w-0">
              {tabs && <div className="max-w-full min-w-0">{tabs}</div>}
              {filters && (
                <div className="flex grow flex-wrap items-center gap-2 min-w-0 *:grow *:basis-36 @4xl:grow-0 @4xl:*:grow-0 @4xl:*:basis-auto">
                  {filters}
                </div>
              )}
            </div>
          )}
          <div className="flex items-center gap-2 w-full @4xl:w-auto @4xl:ml-auto min-w-0">
            {aside && <div className="flex items-center gap-2 shrink-0">{aside}</div>}
            <div className="flex-1 @4xl:flex-none min-w-0">{search}</div>
            {action && <div className="shrink-0">{action}</div>}
          </div>
        </>
      )}
    </div>
  )
}
