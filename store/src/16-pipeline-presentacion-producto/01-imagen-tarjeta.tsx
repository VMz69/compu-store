import { uiMeta } from '@/04-trazabilidad-ui'
import type { Product } from '@/00-director-modelos'

const SOURCE = 'src/16-pipeline-presentacion-producto/01-imagen-tarjeta.tsx'

interface ProductCardMediaProps {
  product: Product
  discount: number
  isFavorite: boolean
  isOutOfStock: boolean
  onToggleFavorite: () => void
  onGoToDetail: () => void
}

export const ProductCardMedia = ({
  product,
  discount,
  isFavorite,
  isOutOfStock,
  onToggleFavorite,
  onGoToDetail,
}: ProductCardMediaProps) => {
  const traceId = `producto.card.${product.id}`

  return (
    <div
      className="relative -mx-3 sm:-mx-5 h-40 sm:h-52 bg-slate-50 dark:bg-slate-800/60 flex items-center justify-center overflow-hidden"
      {...uiMeta({
        id: `${traceId}.media`,
        component: 'ProductCardMedia',
        source: SOURCE,
      })}
    >
      {/* Blurred pillarboxing: la misma foto, ampliada y desenfocada, rellena las barras laterales. */}
      <img
        src={product.imageUrl}
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover scale-125 blur-xl opacity-70 pointer-events-none select-none"
      />

      {discount > 0 ? (
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 bg-amber-400 text-amber-950 text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs z-10 transition-all ${
            isFavorite ? '' : 'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100'
          }`}
        >
          -{discount}%
        </span>
      ) : product.badge ? (
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 bg-brand text-white text-[10px] font-black px-2 py-0.5 rounded-md shadow-xs z-10 transition-all ${
            isFavorite ? '' : 'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100'
          }`}
        >
          {product.badge}
        </span>
      ) : null}

      <button
        type="button"
        onClick={onToggleFavorite}
        title={isFavorite ? 'Quitar de favoritos' : 'Agregar a favoritos'}
        className={`absolute top-2 right-2 sm:top-3 sm:right-3 z-10 w-8 h-8 rounded-full bg-white/90 dark:bg-slate-800 text-slate-400 hover:text-red-500 shadow-sm flex items-center justify-center transition-all cursor-pointer focus-visible:opacity-100 ${
          isFavorite ? 'text-red-500' : 'pointer-fine:opacity-0 pointer-fine:group-hover:opacity-100'
        }`}
        {...uiMeta({
          id: `${traceId}.favorito`,
          component: 'ProductCardMedia',
          source: SOURCE,
        })}
      >
        <i className={`${isFavorite ? 'fa-solid' : 'fa-regular'} fa-heart text-sm`} />
      </button>

      <button
        type="button"
        onClick={onGoToDetail}
        disabled={isOutOfStock}
        className="relative w-full h-full cursor-pointer disabled:cursor-not-allowed"
        {...uiMeta({
          id: `${traceId}.imagen`,
          component: 'ProductCardMedia',
          source: SOURCE,
        })}
      >
        <img
          src={product.imageUrl}
          alt={product.name}
          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
        />
      </button>
    </div>
  )
}
