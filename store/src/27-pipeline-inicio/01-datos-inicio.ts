import { useMemo } from 'react'
import { getDeals, useCatalogStats, useProducts } from '@/00-director-catalogo'

/** Home: 10 categorías y 16 marcas, las más pedidas (rejillas simétricas: 2/5 y 4/8 columnas). */
export const HOME_LIMITS = { categories: 10, brands: 16 } as const

const FEATURED_COUNT = 4

export const useHomeData = () => {
  const stats = useCatalogStats()
  const products = useProducts()

  /**
   * Destacados: primero los marcados «Destacado» en el admin; hasta completar 4, el producto disponible
   * de mayor precio de cada categoría más pedida (el catálogo importado no trae etiquetas).
   */
  const featuredProducts = useMemo(() => {
    const elegidos = products.filter((product) => product.badge === 'Destacado').slice(0, FEATURED_COUNT)
    for (const categoria of stats.rankedCategories) {
      if (elegidos.length >= FEATURED_COUNT) break
      const insignia = products
        .filter((p) => p.category === categoria.slug && p.stock > 0 && !elegidos.includes(p))
        .reduce<(typeof products)[number] | undefined>((mejor, p) => (!mejor || p.price > mejor.price ? p : mejor), undefined)
      if (insignia) elegidos.push(insignia)
    }
    return elegidos
  }, [products, stats.rankedCategories])
  const dealProducts = useMemo(() => getDeals(products, 4), [products])

  return {
    ...stats,
    topCategories: stats.rankedCategories.slice(0, HOME_LIMITS.categories),
    topBrands: stats.rankedBrands.slice(0, HOME_LIMITS.brands),
    featuredProducts,
    dealProducts,
  }
}
