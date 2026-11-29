/**
 * Enlaces fijos del pie. Las 2 categorías más pedidas se insertan después de «Marcas Oficiales»
 * (`useFooterLinks`): antes eran slugs fijos (computadoras, gaming) que el catálogo real ya no tiene.
 */
export const FOOTER_LINKS = [
  { label: 'Inicio', to: '/' },
  { label: 'Ofertas del Mes', to: '/offers' },
  { label: 'Marcas Oficiales', to: '/brands' },
  { label: 'Sobre Nosotros', to: '/about' },
  { label: 'Contacto y Ubicación', to: '/contact' },
]

/** Navegación institucional, alineada a la derecha en la navbar de escritorio. */
export const INFO_LINKS = [
  { to: '/about', label: 'Nosotros', traceId: 'layout.navbar.link.about' },
  { to: '/contact', label: 'Contacto', traceId: 'layout.navbar.link.contact' },
]
