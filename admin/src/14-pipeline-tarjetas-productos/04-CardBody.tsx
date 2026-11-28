import { formatCurrency } from '@/82-pipeline-calculo-importes/02-currency'
import { isolate } from '@/83-pipeline-recursos-publicos/03-events'
import { Switch } from '@/00-director-interfaz'
import { tracer } from '@/00-trazabilidad'
import type { ProductActions } from '../24-pipeline-inventario-productos/00-director-inventario-productos'
import type { Product } from '../25-pipeline-persistencia-catalogo/04-types'
import { StockBadge } from '../15-pipeline-tabla-existencias/03-StockBadge'
import { ReservedBadge } from '../15-pipeline-tabla-existencias/05-ReservedBadge'
import { StockStepper } from '../15-pipeline-tabla-existencias/04-StockStepper'

const t = tracer('CardBody', 'src/14-pipeline-tarjetas-productos/04-CardBody.tsx')

interface CardBodyProps {
  product: Product
  actions: ProductActions
}

/** Información comercial + controles rápidos (stock y visibilidad web). */
export function CardBody({ product: p, actions }: CardBodyProps) {
  return (
    <div className="p-3.5 flex-1 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 text-[10px] text-slate-400 font-mono mb-1">
          <span className="min-w-0 truncate">{p.brand}</span>
          <span className="shrink-0">{p.sku}</span>
        </div>
        <h3
          className="text-xs font-bold text-slate-800 dark:text-slate-100 line-clamp-2 leading-tight"
          title={p.name}
        >
          {p.name}
        </h3>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="min-w-0">
            <span className="text-sm font-black text-brand whitespace-nowrap">{formatCurrency(p.price)}</span>
            {p.originalPrice && (
              <span className="hidden @2xs:inline text-[10px] text-slate-400 line-through ml-1">
                {formatCurrency(p.originalPrice)}
              </span>
            )}
          </div>
          <div className="flex flex-col items-end gap-1 shrink-0">
            <StockBadge stock={p.stock} active={p.active} reorderPoint={p.reorderPoint} />
            <ReservedBadge productId={p.id} stock={p.stock} />
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-2 bg-slate-50 dark:bg-slate-800/60 p-2 rounded-lg text-xs"
          {...isolate}
          {...t(`catalog.card.controls.${p.id}`)}
        >
          <StockStepper
            productId={p.id}
            stock={p.stock}
            editable={actions.permissions.canUpdateStock && !p.lotControl}
            lotControlled={p.lotControl}
            onAdjust={actions.adjustStock}
          />
          {actions.permissions.canToggle && (
            <Switch
              checked={p.active}
              label="Activar/Desactivar visibilidad web"
              onChange={() => actions.toggleVisibility(p.id)}
              {...t(`catalog.card.visibility.${p.id}`)}
            />
          )}
        </div>
      </div>
    </div>
  )
}
