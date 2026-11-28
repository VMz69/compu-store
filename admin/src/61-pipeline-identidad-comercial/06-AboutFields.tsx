import { Field, Textarea } from '@/00-director-interfaz'
import { tracer } from '@/00-trazabilidad'
import type { IdentityFormApi } from './05-useIdentityForm'

const t = tracer('AboutFields', 'src/61-pipeline-identidad-comercial/06-AboutFields.tsx')

const SECTION = 'text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400'
const HINT = 'text-[11px] text-slate-400'
const COUNTER = 'text-[10px] font-bold text-slate-400 tabular-nums'

/**
 * Página «Nosotros» del store (`/#/about`): párrafo del encabezado, misión, visión y valores.
 * El nombre y la ciudad del encabezado salen de los datos comerciales (sección 1).
 * Los cambios se ven en la tienda al recargarla o en su siguiente refresco.
 */
export function AboutFields({ f }: { f: IdentityFormApi }) {
  const { bind, errors: e, about } = f
  const { limits: L, lengths, valueCount } = about
  return (
    <section className="space-y-3 pt-4 border-t border-slate-100 dark:border-slate-800" {...t('settings.identity.about')}>
      <div>
        <h4 className={SECTION}>4 · Página «Nosotros» (tienda)</h4>
        <p className={HINT}>Textos públicos de la sección Nosotros de la tienda web. No se imprimen en documentos.</p>
      </div>
      <Field
        label="Acerca de (encabezado)"
        variant="caps"
        required
        error={e.about}
        aside={<span className={COUNTER}>{lengths.about}/{L.about}</span>}
      >
        <Textarea tone="muted" className="h-20" maxLength={L.about} invalid={Boolean(e.about)} {...bind('about')} {...t('settings.identity.about.text')} />
      </Field>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Field label="Misión" variant="caps" required error={e.mission} aside={<span className={COUNTER}>{lengths.mission}/{L.mission}</span>}>
          <Textarea tone="muted" className="h-24" maxLength={L.mission} invalid={Boolean(e.mission)} {...bind('mission')} {...t('settings.identity.about.mission')} />
        </Field>
        <Field label="Visión" variant="caps" required error={e.vision} aside={<span className={COUNTER}>{lengths.vision}/{L.vision}</span>}>
          <Textarea tone="muted" className="h-24" maxLength={L.vision} invalid={Boolean(e.vision)} {...bind('vision')} {...t('settings.identity.about.vision')} />
        </Field>
      </div>
      <Field
        label="Valores fundamentales"
        variant="caps"
        required
        error={e.values}
        hint={`Uno por línea · de 1 a ${L.maxValues}, de ${L.valueMin} a ${L.valueMax} caracteres, sin repetir`}
        aside={<span className={COUNTER}>{valueCount}/{L.maxValues}</span>}
      >
        <Textarea tone="muted" className="h-28" invalid={Boolean(e.values)} {...bind('values')} {...t('settings.identity.about.values')} />
      </Field>
    </section>
  )
}
