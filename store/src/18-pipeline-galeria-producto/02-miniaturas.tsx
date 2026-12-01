import { uiMeta } from '@/04-trazabilidad-ui'

const SOURCE = 'src/18-pipeline-galeria-producto/02-miniaturas.tsx'

const THUMB_BASE =
  'relative shrink-0 w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-800/60 border-2 transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900'
const THUMB_ACTIVE = 'border-brand shadow-brand-glow'
const THUMB_IDLE = 'border-transparent opacity-70 hover:opacity-100 hover:border-brand-300'

interface ProductGalleryThumbsProps {
  images: string[]
  activeIndex: number
  productName: string
  traceId: string
  onSelect: (index: number) => void
  /** `rail`: columna vertical (desktop) que pasa a fila en móvil. `strip`: siempre fila. */
  variant?: 'rail' | 'strip'
}

export const ProductGalleryThumbs = ({
  images,
  activeIndex,
  productName,
  traceId,
  onSelect,
  variant = 'rail',
}: ProductGalleryThumbsProps) => (
  <div
    className={`flex gap-2.5 overflow-auto hide-scrollbar p-0.5 ${
      variant === 'rail' ? 'flex-row sm:flex-col sm:max-h-[28rem]' : 'flex-row justify-center'
    }`}
    role="group"
    aria-label={`Fotos de ${productName}`}
    {...uiMeta({ id: traceId, component: 'ProductGalleryThumbs', source: SOURCE })}
  >
    {images.map((image, index) => {
      const isActive = index === activeIndex
      return (
        <button
          key={image}
          type="button"
          onClick={() => onSelect(index)}
          onMouseEnter={variant === 'rail' ? () => onSelect(index) : undefined}
          aria-label={`Ver foto ${index + 1} de ${images.length}`}
          aria-current={isActive}
          className={`${THUMB_BASE} ${isActive ? THUMB_ACTIVE : THUMB_IDLE}`}
          {...uiMeta({
            id: `${traceId}.item.${index}`,
            component: 'ProductGalleryThumbs',
            source: SOURCE,
          })}
        >
          <img
            src={image}
            alt=""
            aria-hidden="true"
            loading="lazy"
            className="absolute inset-0 w-full h-full object-cover scale-125 blur-md opacity-70 pointer-events-none select-none"
          />
          <img
            src={image}
            alt=""
            loading="lazy"
            className="absolute inset-0 w-full h-full object-contain"
          />
        </button>
      )
    })}
  </div>
)
