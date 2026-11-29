import { useMemo } from 'react'
import { useBrands, useCategories, useProducts } from '@/38-pipeline-datos-api/00-director-datos-api'
import { getBrandsWithCounts, getCategoriesWithCounts } from '@/10-pipeline-consulta-catalogo/00-director-consulta-catalogo'

/** Marca genérica («Otras»): fuera de las listas «más pedidas»; sigue en «Ver todas las marcas». */
export const GENERIC_BRAND = 'otras'

/** Más pedidas primero (`rank` de la API); sin posición, al final por nombre. */
export const byRank = <T extends { rank?: number; name: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name, 'es'))

/**
 * Estadísticas derivadas del catálogo: conteos por categoría/marca y total de productos.
 * `rankedCategories` / `rankedBrands`: ordenadas por pedidos (navegación, pie y home); las marcas sin la genérica.
 */
export const useCatalogStats = () => {
  const products = useProducts()
  const categories = useCategories()
  const brands = useBrands()
  const categoriesWithCounts = useMemo(
    () => getCategoriesWithCounts(products, categories),
    [products, categories],
  )
  const brandsWithCounts = useMemo(() => getBrandsWithCounts(products, brands), [products, brands])

  const rankedCategories = useMemo(() => byRank(categoriesWithCounts), [categoriesWithCounts])
  const rankedBrands = useMemo(() => byRank(brandsWithCounts.filter((b) => b.slug !== GENERIC_BRAND)), [brandsWithCounts])

  return { categoriesWithCounts, brandsWithCounts, rankedCategories, rankedBrands, totalProducts: products.length }
}
