import { Link } from 'react-router-dom'
import { formatCurrency } from '@/01-pipeline-identidad-tienda/00-director-identidad-tienda'
import { uiMeta } from '@/04-trazabilidad-ui'
import type { Product } from '@/00-director-modelos'

const SOURCE = 'src/16-pipeline-presentacion-producto/03-acciones-tarjeta.tsx'

/** En móvil el stock solo se muestra cuando quedan estas unidades o menos. */
const LOW_STOCK = 3

interface ProductCardActionsProps {
  product: Product
  availableStock: number
  isOutOfStock: boolean
  onAddToCart: () => void
}

export const ProductCardActions = ({
  product,
  availableStock,
  isOutOfStock,
  onAddToCart,
}: ProductCardActionsProps) => {
  const traceId = `producto.card.${product.id}`

  const renderCartButton = (className: string) => (
    <button
      type="button"
      onClick={onAddToCart}
      disabled={isOutOfStock || availableStock <= 0}
      title="Agregar al carrito"
      aria-label={`Agregar ${product.name} al carrito`}
      className={`shrink-0 rounded-xl bg-brand hover:bg-brand-hover text-white font-bold transition-all items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-xs cursor-pointer ${className}`}
      {...uiMeta({
        id: `${traceId}.agregar`,
        component: 'ProductCardActions',
        source: SOURCE,
      })}
    >
      <i className="fa-solid fa-cart-plus" />
    </button>
  )

  return (
    <div
      className="mt-2 sm:mt-4 sm:pt-3 sm:border-t border-slate-100 dark:border-slate-800 sm:space-y-3"
      {...uiMeta({
        id: `${traceId}.acciones`,
        component: 'ProductCardActions',
        source: SOURCE,
      })}
    >
      <div className="flex items-center justify-between gap-2 sm:flex-wrap sm:items-baseline sm:gap-y-0">
        <div className="min-w-0">
          <span className="text-base sm:text-lg font-black text-brand-dark dark:text-sky-400">
            {formatCurrency(product.price)}
          </span>
          {product.originalPrice ? (
            <span className="block sm:inline text-[11px] sm:text-xs text-slate-400 dark:text-slate-500 line-through sm:ml-1.5 font-bold leading-tight">
              {formatCurrency(product.originalPrice)}
            </span>
          ) : null}
          {isOutOfStock ? (
            <span className="block sm:hidden text-[10px] font-bold text-red-500 leading-tight">Agotado</span>
          ) : availableStock <= LOW_STOCK ? (
            <span className="block sm:hidden text-[10px] font-bold text-amber-600 dark:text-amber-400 leading-tight">
              ¡Últimas {availableStock}!
            </span>
          ) : null}
        </div>
        <span className="hidden sm:inline text-[10px] font-semibold text-slate-400 dark:text-slate-500">
          {isOutOfStock ? (
            <span className="text-red-500 font-bold">Agotado</span>
          ) : (
            `Stock: ${availableStock}`
          )}
        </span>
        {renderCartButton('flex sm:hidden w-10 h-10 text-sm')}
      </div>

      <div className="hidden sm:flex items-center gap-2">
        <Link
          to={`/product/${product.id}`}
          className="flex-1 py-2 px-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-brand text-slate-700 dark:text-slate-200 hover:text-brand text-xs font-bold transition-all text-center"
          {...uiMeta({
            id: `${traceId}.ver-detalle`,
            component: 'ProductCardActions',
            source: SOURCE,
          })}
        >
          Ver Detalle
        </Link>
        {renderCartButton('hidden sm:flex p-2 w-9 h-9 text-xs')}
      </div>
    </div>
  )
}
