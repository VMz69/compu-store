import { useMemo, type ChangeEvent } from 'react'
import type { SegmentedTabItem } from '@/00-director-interfaz'
import { STOCK_FILTER_OPTIONS } from '../25-pipeline-persistencia-catalogo/02-catalog.service'
import { useProductFiltersStore } from './02-filters.store'
import { useCatalogStore } from '../25-pipeline-persistencia-catalogo/00-director-persistencia-catalogo'
import type { StockFilter } from '../25-pipeline-persistencia-catalogo/04-types'

/**
 * Estado y handlers de la barra de filtros de Productos.
 * Doble filtro: pestañas por categoría (con el total de productos de cada una, sin depender del
 * buscador ni del estado, como en Ofertas) + selector de estado de stock.
 */
export function useProductFilters() {
  const categories = useCatalogStore((s) => s.categories)
  const products = useCatalogStore((s) => s.products)
  const search = useProductFiltersStore((s) => s.search)
  const category = useProductFiltersStore((s) => s.category)
  const stockFilter = useProductFiltersStore((s) => s.stockFilter)
  const viewMode = useProductFiltersStore((s) => s.viewMode)
  const setSearch = useProductFiltersStore((s) => s.setSearch)
  const setCategory = useProductFiltersStore((s) => s.setCategory)
  const setStockFilter = useProductFiltersStore((s) => s.setStockFilter)
  const setViewMode = useProductFiltersStore((s) => s.setViewMode)

  const categoryTabs = useMemo<SegmentedTabItem<string>[]>(() => {
    const counts = new Map<string, number>()
    for (const p of products) counts.set(p.category.toLowerCase(), (counts.get(p.category.toLowerCase()) ?? 0) + 1)
    return [
      { id: 'all', label: 'Todas', count: products.length },
      ...categories.map((c) => ({ id: c.id, label: c.name, icon: c.icon, count: counts.get(c.id.toLowerCase()) ?? 0 })),
    ]
  }, [categories, products])
  const activeTab = categoryTabs.find((tab) => tab.id === category)

  return {
    search,
    category,
    stockFilter,
    viewMode,
    categoryTabs,
    /** Ubicación en la barra («Productos › Laptops»). */
    areaLabel: activeTab && activeTab.id !== 'all' ? activeTab.label : 'Todas las categorías',
    stockOptions: STOCK_FILTER_OPTIONS,
    onSearch: (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
    clearSearch: () => setSearch(''),
    onCategory: (id: string) => setCategory(id),
    onStock: (e: ChangeEvent<HTMLSelectElement>) => setStockFilter(e.target.value as StockFilter),
    showGrid: () => setViewMode('grid'),
    showTable: () => setViewMode('table'),
  }
}

export type ProductFiltersApi = ReturnType<typeof useProductFilters>
