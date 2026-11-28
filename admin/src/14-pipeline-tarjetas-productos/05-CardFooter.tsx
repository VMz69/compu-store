import { isolate } from '@/83-pipeline-recursos-publicos/03-events'
import { Button, IconButton } from '@/00-director-interfaz'
import { tracer } from '@/00-trazabilidad'
import type { ProductActions } from '../24-pipeline-inventario-productos/00-director-inventario-productos'
import type { Product } from '../25-pipeline-persistencia-catalogo/04-types'

const t = tracer('CardFooter', 'src/14-pipeline-tarjetas-productos/05-CardFooter.tsx')

interface CardFooterProps {
  product: Product
  actions: ProductActions
}

/** Pie de la tarjeta: SKU y acciones de edición/eliminación según permisos. */
export function CardFooter({ product, actions }: CardFooterProps) {
  return (
    <div
      className="px-3.5 py-2.5 bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2"
      {...isolate}
      {...t(`catalog.card.footer.${product.id}`)}
    >
      <span className="hidden @2xs:inline min-w-0 truncate text-[10px] font-mono font-bold text-slate-400">SKU: {product.sku}</span>
      <div className="ml-auto flex items-center gap-2 shrink-0">
        {actions.permissions.canEdit && (
          <Button
            variant="tint"
            size="xs"
            icon="fa-solid fa-pen"
            title="Editar Producto"
            onClick={() => actions.openEdit(product)}
            {...t(`catalog.card.edit.${product.id}`)}
          >
            Editar
          </Button>
        )}
        {actions.permissions.canDelete && (
          <IconButton
            icon="fa-solid fa-trash"
            label="Eliminar Producto"
            tone="danger"
            sizeClass="w-7 h-7"
            iconClass="text-[10px]"
            onClick={() => actions.promptDelete(product)}
            {...t(`catalog.card.delete.${product.id}`)}
          />
        )}
      </div>
    </div>
  )
}
