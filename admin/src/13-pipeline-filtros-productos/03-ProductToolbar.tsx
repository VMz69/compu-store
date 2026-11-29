import { Button, ListToolbar, LiveSearch, Select } from '@/00-director-interfaz'
import { tracer } from '@/00-trazabilidad'
import type { ProductFiltersApi } from './00-director-filtros-productos'
import { ViewModeToggle } from './04-ViewModeToggle'

const t = tracer('ProductToolbar', 'src/13-pipeline-filtros-productos/03-ProductToolbar.tsx')

interface ProductToolbarProps {
  filters: ProductFiltersApi
  count: number
  canCreate: boolean
  onCreate: () => void
}

/** Barra de una línea: buscador expandido · categoría (con totales) · estado · vista · "Nuevo producto". */
export function ProductToolbar({ filters, count, canCreate, onCreate }: ProductToolbarProps) {
  return (
    <ListToolbar
      traceId="catalog.toolbar"
      expandedSearch
      context={['Productos', filters.areaLabel]}
      search={
        <LiveSearch
          value={filters.search}
          onChange={filters.onSearch}
          onClear={filters.clearSearch}
          resultCount={count}
          placeholder="Buscar nombre, SKU, marca o modelo…"
          aria-label="Buscar productos"
          wrapperClassName="w-full"
          {...t('catalog.toolbar.search')}
        />
      }
      filters={
        <>
          <Select tone="filter" options={filters.categoryOptions} value={filters.category} onChange={filters.onCategory} aria-label="Filtrar por categoría" {...t('catalog.toolbar.category')} />
          <Select tone="filter" options={filters.stockOptions} value={filters.stockFilter} onChange={filters.onStock} aria-label="Filtrar por disponibilidad" {...t('catalog.toolbar.stock')} />
        </>
      }
      aside={<ViewModeToggle mode={filters.viewMode} onGrid={filters.showGrid} onTable={filters.showTable} />}
      action={
        canCreate && (
          <Button icon="fa-solid fa-plus" onClick={onCreate} {...t('catalog.toolbar.create')}>
            Nuevo producto
          </Button>
        )
      }
    />
  )
}
