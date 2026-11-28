import { tracer } from '@/00-trazabilidad'
import type { ProductActions } from '../24-pipeline-inventario-productos/00-director-inventario-productos'
import type { Product } from '../25-pipeline-persistencia-catalogo/04-types'
import { ProductCard } from './02-ProductCard'

const t = tracer('ProductGrid', 'src/14-pipeline-tarjetas-productos/01-ProductGrid.tsx')

interface ProductGridProps {
  items: Product[]
  actions: ProductActions
}

/** Columnas según el ancho útil (container query), no del viewport: depende de la barra lateral. */
export function ProductGrid({ items, actions }: ProductGridProps) {
  return (
    <div className="@container">
      <div
        className="grid grid-cols-1 @xl:grid-cols-2 @3xl:grid-cols-3 @6xl:grid-cols-4 gap-4"
        {...t('catalog.grid')}
      >
        {items.map((product) => (
          <ProductCard key={product.id} product={product} actions={actions} />
        ))}
      </div>
    </div>
  )
}
