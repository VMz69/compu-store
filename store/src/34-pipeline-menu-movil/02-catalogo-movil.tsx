import { Link } from 'react-router-dom'
import { MOBILE_SECTION_TITLE } from './01-navegacion.styles'
import { uiMeta } from '@/04-trazabilidad-ui'
import type { BrandWithCount, CategoryWithCount } from '@/00-director-modelos'

const SOURCE = 'src/34-pipeline-menu-movil/02-catalogo-movil.tsx'

const tileClass = (active: boolean) =>
  `flex min-h-12 items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-bold transition-colors active:scale-[0.99] ${
    active
      ? 'bg-brand-50 text-brand dark:bg-brand-950/60'
      : 'bg-slate-50 text-slate-700 hover:bg-slate-100 active:bg-slate-200 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800 dark:active:bg-slate-700'
  }`

/** Último elemento de cada lista: lleva a la vista completa («Ver todas»), más visible que un enlace en el título. */
const SEE_ALL_TILE =
  'flex min-h-12 items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold text-brand bg-brand-50 dark:bg-brand-950/60 transition-colors active:scale-[0.99]'

interface SeeAllTileProps {
  to: string
  label: string
  total: number
  traceId: string
  className?: string
  onNavigate: () => void
}

const SeeAllTile = ({ to, label, total, traceId, className = '', onNavigate }: SeeAllTileProps) => (
  <Link to={to} onClick={onNavigate} className={`${SEE_ALL_TILE} ${className}`} {...uiMeta({ id: traceId, component: 'MobileMenuCatalog', source: SOURCE })}>
    <span className="truncate">{label}</span>
    <span className="text-[11px] font-semibold opacity-80">({total})</span>
    <i className="fa-solid fa-chevron-right text-[9px]" aria-hidden="true" />
  </Link>
)

interface MobileMenuCatalogProps {
  categories: CategoryWithCount[]
  brands: BrandWithCount[]
  totals: { categories: number; brands: number }
  pathname: string
  onNavigate: () => void
}

/** Hasta 10 categorías y 10 marcas, las más pedidas (orden y recorte en `useNavbar`), + «Ver todas». */
export const MobileMenuCatalog = ({ categories, brands, totals, pathname, onNavigate }: MobileMenuCatalogProps) => (
  <>
    <section aria-labelledby="mobile-menu-categories" className="space-y-2.5">
      <h2 id="mobile-menu-categories" className={MOBILE_SECTION_TITLE}>Categorías más pedidas</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {categories.map((category) => (
          <Link
            key={category.id}
            to={`/category/${category.slug}`}
            onClick={onNavigate}
            aria-current={pathname === `/category/${category.slug}` ? 'page' : undefined}
            className={tileClass(pathname === `/category/${category.slug}`)}
            {...uiMeta({ id: `layout.mobile-menu.category.${category.slug}`, component: 'MobileMenuCatalog', source: SOURCE })}
          >
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white text-brand shadow-xs dark:bg-slate-900">
              <i className={`${category.icon} text-sm`} />
            </span>
            <span className="truncate">{category.name}</span>
          </Link>
        ))}
        <SeeAllTile to="/categories" label="Ver todas las categorías" total={totals.categories} traceId="layout.mobile-menu.categories.all" className="col-span-full" onNavigate={onNavigate} />
      </div>
    </section>

    <section aria-labelledby="mobile-menu-brands" className="space-y-2.5 border-t border-slate-100 pt-4 dark:border-slate-800">
      <h2 id="mobile-menu-brands" className={MOBILE_SECTION_TITLE}>Marcas más pedidas</h2>
      <div className="grid grid-cols-4 gap-2">
        {brands.map((brand) => (
          <Link
            key={brand.id}
            to={`/brand/${brand.slug}`}
            onClick={onNavigate}
            aria-current={pathname === `/brand/${brand.slug}` ? 'page' : undefined}
            className={`${tileClass(pathname === `/brand/${brand.slug}`)} justify-center`}
            {...uiMeta({ id: `layout.mobile-menu.brand.${brand.slug}`, component: 'MobileMenuCatalog', source: SOURCE })}
          >
            <span className="truncate">{brand.name}</span>
          </Link>
        ))}
        <SeeAllTile to="/brands" label="Ver todas las marcas" total={totals.brands} traceId="layout.mobile-menu.brands.all" className="col-span-full" onNavigate={onNavigate} />
      </div>
    </section>
  </>
)
