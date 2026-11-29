import { useEffect, useMemo, useState } from 'react'
import { useCatalogStats } from '@/00-director-catalogo'
import { SIN_IMAGEN, useOfferCampaigns, useProducts } from '@/38-pipeline-datos-api/00-director-datos-api'
import { useUIStore } from '@/02-pipeline-preferencias-interfaz/00-director-preferencias-interfaz'
import { formatCurrency } from '@/01-pipeline-identidad-tienda/00-director-identidad-tienda'
import type { CategoryWithCount, OfferCampaign, Product, Promotion } from '@/00-director-modelos'

const AUTOPLAY_MS = 7000

/**
 * Diapositivas del carrusel desde la API (pulido previo a L19; antes eran campañas locales de la demo
 * dirigidas a categorías que ya no existen): primero las ofertas vigentes del admin (hasta 4) y, para
 * llegar a 3 como mínimo, las categorías más pedidas con su precio más bajo real.
 */
const MAX_OFERTAS = 4
const MIN_DIAPOSITIVAS = 3

/** Paletas rotativas (las mismas de la versión anterior del carrusel). */
const ESTILOS = [
  { badgeColor: 'bg-amber-400 text-amber-950', gradient: 'from-brand-navy via-brand to-brand-accent' },
  { badgeColor: 'bg-sky-400 text-sky-950', gradient: 'from-slate-900 via-brand-dark to-brand' },
  { badgeColor: 'bg-emerald-400 text-emerald-950', gradient: 'from-indigo-950 via-brand-navy to-brand-hover' },
]

/**
 * Foto real del producto o '' si aún no tiene: la imagen genérica («Sin imagen») a sangre se vería mal
 * en el carrusel, así que el componente muestra el ícono de la diapositiva en su lugar.
 */
const imagen = (producto: Product | undefined) => (producto && producto.imageUrl !== SIN_IMAGEN ? producto.imageUrl : '')

const desdeOferta = (o: OfferCampaign, porId: Map<number, Product>, i: number): Promotion => {
  const productos = o.productIds.map((id) => porId.get(id)).filter((p): p is Product => Boolean(p))
  const unico = productos.length === 1 ? productos[0] : undefined
  return {
    id: o.id,
    badge: o.badge || 'OFERTA',
    title: o.title.toUpperCase(),
    discountText: o.discountType === 'percent' ? `${o.value}% DE DESCUENTO` : `${formatCurrency(o.value)} DE DESCUENTO`,
    description: o.description || `Precio especial en ${productos.length} producto(s) seleccionados.`,
    ctaText: unico ? 'Ver producto' : 'Ver productos en oferta',
    ctaTo: unico ? `/product/${unico.id}` : '/offers',
    // Como en las categorías: el primer producto de la oferta que tenga foto.
    imageUrl: imagen(productos.find((p) => p.imageUrl !== SIN_IMAGEN)),
    icon: 'fa-solid fa-tags',
    ...ESTILOS[i % ESTILOS.length]!,
  }
}

const desdeCategoria = (c: CategoryWithCount, catalogo: Product[], i: number): Promotion => {
  const propios = catalogo.filter((p) => p.category === c.slug)
  const masBarato = propios.reduce<Product | undefined>((min, p) => (!min || p.price < min.price ? p : min), undefined)
  return {
    id: -(i + 1),
    badge: 'MÁS PEDIDOS',
    title: c.name.toUpperCase(),
    discountText: masBarato ? `DESDE ${formatCurrency(masBarato.price)}` : 'CONSULTA PRECIOS',
    description: c.description,
    ctaText: 'Ver categoría',
    ctaTo: `/category/${c.slug}`,
    imageUrl: imagen(propios.find((p) => p.imageUrl !== SIN_IMAGEN)),
    icon: c.icon,
    ...ESTILOS[i % ESTILOS.length]!,
  }
}

/**
 * Carrusel del hero: navegación circular y autoplay.
 *
 * El autoplay se pausa al interactuar (hover/foco) y se desactiva si el usuario
 * prefiere movimiento reducido, cumpliendo el criterio de accesibilidad de
 * contenido en movimiento.
 */
export const useHeroSlider = () => {
  const activeSlide = useUIStore((state) => state.activeHeroSlide)
  const setSlide = useUIStore((state) => state.setHeroSlide)
  const [isPaused, setIsPaused] = useState(false)
  const products = useProducts()
  const offers = useOfferCampaigns()
  const { rankedCategories } = useCatalogStats()
  const promotions = useMemo(() => {
    const porId = new Map(products.map((p) => [p.id, p]))
    const deOfertas = offers.slice(0, MAX_OFERTAS).map((o, i) => desdeOferta(o, porId, i))
    const faltan = Math.max(0, MIN_DIAPOSITIVAS - deOfertas.length)
    const deCategorias = rankedCategories.slice(0, faltan).map((c, i) => desdeCategoria(c, products, deOfertas.length + i))
    return [...deOfertas, ...deCategorias]
  }, [offers, products, rankedCategories])
  const total = promotions.length
  const promotion = promotions[activeSlide] ?? promotions[0]

  const goTo = (index: number) => setSlide(index, total)
  const next = () => setSlide(activeSlide + 1, total)
  const prev = () => setSlide(activeSlide - 1, total)

  useEffect(() => {
    if (isPaused || total <= 1) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = setInterval(() => {
      const state = useUIStore.getState()
      state.setHeroSlide(state.activeHeroSlide + 1, total)
    }, AUTOPLAY_MS)

    return () => clearInterval(timer)
  }, [isPaused, total])

  return {
    promotion,
    activeSlide,
    total,
    goTo,
    next,
    prev,
    pause: () => setIsPaused(true),
    resume: () => setIsPaused(false),
  }
}
