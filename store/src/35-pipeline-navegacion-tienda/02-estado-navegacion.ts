import { useEffect, useMemo, useRef } from 'react'
import { useLocation } from 'react-router-dom'
import { useClickOutside } from '@/02-pipeline-preferencias-interfaz/00-director-preferencias-interfaz'
import { useCatalogStats } from '@/00-director-catalogo'
import { useUIStore } from '@/02-pipeline-preferencias-interfaz/00-director-preferencias-interfaz'
import { FOOTER_LINKS } from './01-enlaces-navegacion.config'

/** Límites de la navegación: barra de escritorio (5) y panel «Explorar» / menú móvil (10). */
export const NAV_LIMITS = { quick: 5, menu: 10 } as const

/** Marca genérica («Otras»): fuera de las listas cortas de navegación; sigue en «Ver todas las marcas». */
const GENERIC_BRAND = 'otras'

/** Más pedidas primero (`rank` de la API); sin posición, al final por nombre. */
const byRank = <T extends { rank?: number; name: string }>(items: T[]): T[] =>
  [...items].sort((a, b) => (a.rank ?? Number.MAX_SAFE_INTEGER) - (b.rank ?? Number.MAX_SAFE_INTEGER) || a.name.localeCompare(b.name, 'es'))

/** Ruta activa para un destino exacto o para cualquiera de sus subrutas. */
const matches = (pathname: string, exact: string[], prefixes: string[] = []) =>
  exact.includes(pathname) || prefixes.some((prefix) => pathname.startsWith(prefix))

/**
 * Estado de la navegación: panel «Explorar», menú móvil y ruta activa.
 * Cierra los overlays al cambiar de ruta, al hacer click fuera y con Esc.
 */
export const useNavbar = () => {
  const navRef = useRef<HTMLElement | null>(null)
  const { pathname } = useLocation()
  const { categoriesWithCounts, brandsWithCounts } = useCatalogStats()
  const rankedCategories = useMemo(() => byRank(categoriesWithCounts), [categoriesWithCounts])
  const rankedBrands = useMemo(() => byRank(brandsWithCounts.filter((b) => b.slug !== GENERIC_BRAND)), [brandsWithCounts])

  const isExploreMenuOpen = useUIStore((state) => state.isExploreMenuOpen)
  const isMobileMenuOpen = useUIStore((state) => state.isMobileMenuOpen)
  const toggleExploreMenu = useUIStore((state) => state.toggleExploreMenu)
  const closeOverlays = useUIStore((state) => state.closeOverlays)
  const isAnyOpen = isExploreMenuOpen || isMobileMenuOpen

  useEffect(() => {
    closeOverlays()
  }, [pathname, closeOverlays])

  useEffect(() => {
    if (!isAnyOpen) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeOverlays()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isAnyOpen, closeOverlays])

  useClickOutside(navRef, closeOverlays, isAnyOpen)

  return {
    navRef,
    pathname,
    /** Barra de escritorio: las 5 más pedidas (+ «Ver más»). */
    quickCategories: rankedCategories.slice(0, NAV_LIMITS.quick),
    /** Panel «Explorar» y menú móvil: las 10 más pedidas de cada lista (+ «Ver todas»). */
    categories: rankedCategories.slice(0, NAV_LIMITS.menu),
    brands: rankedBrands.slice(0, NAV_LIMITS.menu),
    totals: { categories: categoriesWithCounts.length, brands: brandsWithCounts.length },
    isExploreMenuOpen,
    isMobileMenuOpen,
    isCatalogActive: matches(pathname, ['/categories', '/brands'], ['/category/', '/brand/']),
    isOffersActive: pathname === '/offers',
    toggleExploreMenu: () => toggleExploreMenu(),
    closeOverlays,
  }
}

/** Pie de página: enlaces fijos con las 2 categorías más pedidas después de «Marcas Oficiales». */
export const useFooterLinks = () => {
  const { categoriesWithCounts } = useCatalogStats()
  return useMemo(() => {
    const top = byRank(categoriesWithCounts)
      .slice(0, 2)
      .map((c) => ({ label: c.name, to: `/category/${c.slug}` }))
    const marcas = FOOTER_LINKS.findIndex((link) => link.to === '/brands') + 1
    return [...FOOTER_LINKS.slice(0, marcas), ...top, ...FOOTER_LINKS.slice(marcas)]
  }, [categoriesWithCounts])
}
