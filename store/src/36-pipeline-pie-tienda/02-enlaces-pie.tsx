import { Link } from 'react-router-dom'
import { useFooterLinks } from '@/35-pipeline-navegacion-tienda/00-director-navegacion-tienda'
import { uiMeta } from '@/04-trazabilidad-ui'

const SOURCE = 'src/36-pipeline-pie-tienda/02-enlaces-pie.tsx'

/** Enlaces del pie: fijos + las 2 categorías más pedidas (`useFooterLinks`). */
export const FooterLinks = () => {
  const links = useFooterLinks()
  return (
    <div
      {...uiMeta({ id: 'layout.footer.links', component: 'FooterLinks', source: SOURCE })}
    >
      <h3 className="text-white font-bold text-sm mb-4 tracking-wider uppercase border-b border-slate-700/60 pb-2">
        Navegación
      </h3>
      <ul className="space-y-2 text-xs">
        {links.map((link) => (
          <li key={link.to}>
            <Link
              to={link.to}
              className="hover:text-brand-accent transition-colors"
              {...uiMeta({
                id: `layout.footer.link.${link.to}`,
                component: 'FooterLinks',
                source: SOURCE,
              })}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  )
}
