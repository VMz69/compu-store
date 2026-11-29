export type SortBy = 'featured' | 'price-asc' | 'price-desc' | 'discount' | 'name-asc'

export interface Category {
  id: string
  name: string
  slug: string
  icon: string
  description: string
  /** Posición por pedidos (1 = la más pedida), calculada por la API; ordena la navegación. */
  rank?: number
}

export interface Brand {
  id: string
  name: string
  slug: string
  icon: string
  description: string
  /** Posición por pedidos (1 = la más pedida), calculada por la API; ordena la navegación. */
  rank?: number
}

export interface Product {
  id: number
  name: string
  slug: string
  /** Slugs (filtros, rutas y relacionados). */
  brand: string
  category: string
  /** Nombres visibles («Klip Xtreme», «Tintas y cartuchos»); el slug queda como respaldo en carritos guardados. */
  brandName?: string
  categoryName?: string
  price: number
  originalPrice: number | null
  stock: number
  badge: string | null
  rating: number
  reviewsCount: number
  imageUrl: string
  /** Fotos adicionales de la galería de detalle; la portada siempre es `imageUrl`. */
  images?: string[]
  description: string
  specs: string[]
}

export interface CategoryWithCount extends Category {
  count: number
}

export interface BrandWithCount extends Brand {
  count: number
}

/** Oferta vigente creada en el admin (campaña del carrusel; `GET /tienda/ofertas`). */
export interface OfferCampaign {
  id: number
  title: string
  badge: string
  description: string
  discountType: 'percent' | 'amount'
  value: number
  endsAt: string
  productIds: number[]
}

export interface Promotion {
  id: number
  badge: string
  title: string
  discountText: string
  description: string
  ctaText: string
  /** Destino del botón principal (producto, `/offers` o categoría). */
  ctaTo: string
  badgeColor: string
  /** Foto real del producto; vacío si aún no tiene (el carrusel muestra `icon` en su lugar). */
  imageUrl: string
  /** Ícono decorativo cuando no hay foto (categoría u oferta). */
  icon: string
  gradient: string
}

/**
 * Estado de moderación. El back office (/admin › Comentarios) aprueba o rechaza;
 * el Front Office solo muestra los `aprobado`.
 */
export type ReviewStatus = 'pendiente' | 'aprobado' | 'rechazado'

export interface Review {
  id: number
  author: string
  city: string
  rating: number
  date: string
  title: string
  comment: string
  verified: boolean
  /** Ausente en las reseñas de muestra (ya publicadas): se asume `aprobado`. */
  status?: ReviewStatus
}

export interface ProductFilters {
  category?: string
  brand?: string
  searchQuery?: string
  sortBy?: SortBy
  onlyOffers?: boolean
}
