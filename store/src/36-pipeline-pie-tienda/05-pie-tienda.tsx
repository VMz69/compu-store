import { FooterBrand } from './01-identidad-pie'
import { FooterLinks } from './02-enlaces-pie'
import { FooterSocial } from './03-redes-sociales'
import { FooterStoreInfo } from './04-informacion-pie'
import { STORE_CONFIG, getStoreCityName } from '@/01-pipeline-identidad-tienda/00-director-identidad-tienda'
import { uiMeta } from '@/04-trazabilidad-ui'
import marcaVmz from '@/00-recursos-estaticos/11-marca-vmz.png'

const SOURCE = 'src/36-pipeline-pie-tienda/05-pie-tienda.tsx'

export const Footer = () => (
  <footer
    className="bg-brand-navy text-slate-300 border-t-4 border-brand mt-auto"
    {...uiMeta({ id: 'layout.footer', component: 'Footer', source: SOURCE })}
  >
    <div className="max-w-app mx-auto px-4 sm:px-6 lg:px-8 2xl:px-10 py-8 sm:py-12 lg:py-16">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-8 sm:gap-8 lg:gap-12">
        <FooterBrand />
        <FooterStoreInfo />
        <FooterLinks />
        <FooterSocial />
      </div>

      <div
        className="mt-8 sm:mt-12 flex flex-col items-center justify-center gap-3 border-t border-slate-800 pt-6 text-center text-xs text-slate-500"
        {...uiMeta({
          id: 'layout.footer.legal',
          component: 'Footer',
          source: SOURCE,
        })}
      >
        <p
          className="max-w-2xl text-balance"
          {...uiMeta({
            id: 'layout.footer.copyright',
            component: 'Footer',
            source: SOURCE,
          })}
        >
          &copy; 2026 {STORE_CONFIG.name}. Todos los derechos reservados. {getStoreCityName()},{' '}
          {STORE_CONFIG.country}.
        </p>
        <p
          className="text-center"
          {...uiMeta({
            id: 'layout.footer.credits',
            component: 'Footer',
            source: SOURCE,
          })}
        >
          Developed by{' '}
          <a
            href="https://github.com/VMz69"
            target="_blank"
            rel="noopener noreferrer"
            className="font-medium text-slate-400 underline decoration-transparent decoration-2 underline-offset-4 transition-all duration-200 hover:text-brand-300 hover:decoration-brand-400 hover:drop-shadow-[0_0_6px_rgba(59,130,246,0.6)]"
          >
            VMz
          </a>{' '}
          &amp; Dev Team
        </p>
        <a
          href="https://github.com/VMz69"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="VMz en GitHub"
          className="group/marca block rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-400"
          {...uiMeta({
            id: 'layout.footer.marca',
            component: 'Footer',
            source: SOURCE,
          })}
        >
          <img
            src={marcaVmz}
            alt=""
            loading="lazy"
            width={40}
            height={40}
            className="h-10 w-10 opacity-50 grayscale transition-all duration-300 group-hover/marca:opacity-100 group-hover/marca:grayscale-0 group-focus-visible/marca:opacity-100 group-focus-visible/marca:grayscale-0"
          />
        </a>
      </div>
    </div>
  </footer>
)
