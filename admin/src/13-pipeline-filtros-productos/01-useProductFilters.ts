import { useMemo, type ChangeEvent } from 'react'
import { filterProducts, STOCK_FILTER_OPTIONS } from '../25-pipeline-persistencia-catalogo/02-catalog.service'
import { useProductFiltersStore } from './02-filters.store'
import { useCatalogStore } from '../25-pipeline-persistencia-catalogo/00-director-persistencia-catalogo'
import type { StockFilter } from '../25-pipeline-persistencia-catalogo/04-types'

/**
 * Estado y handlers de la barra de filtros de Productos.
 * Doble filtro: selector de categoría con el total de productos de cada una entre paréntesis (sin
 * depender del buscador ni del estado) + selector de estado de stock, también con su total (misma
 * regla que el listado: `filterProducts`).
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

  const categoryOptions = useMemo(() => {
    const counts = new Map<string, number>()
    for (const p of products) counts.set(p.category.toLowerCase(), (counts.get(p.category.toLowerCase()) ?? 0) + 1)
    return [
      { value: 'all', label: `Todas las categorías (${products.length})` },
      ...categories.map((c) => ({ value: c.id, label: `${c.name} (${counts.get(c.id.toLowerCase()) ?? 0})` })),
    ]
  }, [categories, products])
  const activeCategory = categories.find((c) => c.id === category)
  const stockOptions = useMemo(
    () =>
      STOCK_FILTER_OPTIONS.map((o) => ({
        ...o,
        label: `${o.label} (${filterProducts(products, { category: 'all', search: '', stockFilter: o.value as StockFilter }).length})`,
      })),
    [products],
  )

  return {
    search,
    category,
    stockFilter,
    viewMode,
    categoryOptions,
    /** Ubicación en la barra («Productos › Laptops»). */
    areaLabel: activeCategory?.name ?? 'Todas las categorías',
    stockOptions,
    onSearch: (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
    clearSearch: () => setSearch(''),
    onCategory: (e: ChangeEvent<HTMLSelectElement>) => setCategory(e.target.value),
    onStock: (e: ChangeEvent<HTMLSelectElement>) => setStockFilter(e.target.value as StockFilter),
    showGrid: () => setViewMode('grid'),
    showTable: () => setViewMode('table'),
  }
}

export type ProductFiltersApi = ReturnType<typeof useProductFilters>
