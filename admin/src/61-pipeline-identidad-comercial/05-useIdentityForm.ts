import { useState, type FormEvent } from 'react'
import { ensurePermission, usePermission } from '@/00-director-acceso'
import { useFormState } from '@/77-pipeline-edicion-formularios/03-useFormState'
import { toast } from '@/76-pipeline-avisos-globales/02-toast.store'
import { ABOUT_LIMITS, ESTABLISHMENT_TYPES, formatInvoiceNumber, nextInvoiceNumber, parseValues, toWhatsappNumber, validateIdentity, type IdentityValues } from '../62-pipeline-parametros-emisor/03-identity'
import { useLastInvoiceNumber } from '../62-pipeline-parametros-emisor/04-invoiceNumberPort'
import { useSettingsStore } from '../62-pipeline-parametros-emisor/02-store'

/** Formulario de identidad: datos comerciales, contribuyente (DTE), numeración y página «Nosotros» del store. */
export function useIdentityForm() {
  const settings = useSettingsStore((s) => s.settings)
  const updateSettings = useSettingsStore((s) => s.updateSettings)
  const isLoading = useSettingsStore((s) => s.isLoading)
  const canEdit = usePermission('canEditSettings')
  const [submitted, setSubmitted] = useState(false)
  const lastIssued = useLastInvoiceNumber()
  const { values, bind } = useFormState<IdentityValues>({
    name: settings.name,
    email: settings.email,
    phone: settings.phones[0] ?? '',
    phone2: settings.phones[1] ?? '',
    address: settings.address,
    legalName: settings.legalName,
    nit: settings.nit,
    nrc: settings.nrc,
    economicActivity: settings.economicActivity,
    establishmentType: settings.establishmentType,
    // Si la semilla ya quedó atrás (se emitieron facturas), el campo arranca vacío.
    invoiceSeed: settings.invoiceSeed && (lastIssued === null || settings.invoiceSeed > lastIssued) ? String(settings.invoiceSeed) : '',
    about: settings.about,
    mission: settings.mission,
    vision: settings.vision,
    values: settings.values.join('\n'),
  })
  const errors = submitted ? validateIdentity(values, lastIssued) : {}
  const next = nextInvoiceNumber(values.invoiceSeed, lastIssued)

  const onSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setSubmitted(true)
    if (Object.keys(validateIdentity(values, lastIssued)).length > 0) return toast('Revisa los datos marcados.', 'warning')
    if (!ensurePermission('canEditSettings', 'No tienes permiso para editar la configuración')) return
    const emitter = {
      name: values.name.trim(),
      email: values.email.trim().toLowerCase(),
      address: values.address.trim(),
      phones: [values.phone.trim(), values.phone2.trim()].filter(Boolean),
      legalName: values.legalName.trim().toUpperCase(),
      nit: values.nit.trim(),
      nrc: values.nrc.trim(),
      economicActivity: values.economicActivity.trim(),
      establishmentType: values.establishmentType,
      invoiceSeed: values.invoiceSeed.trim() ? Number(values.invoiceSeed.trim()) : null,
    }
    // El aviso de «próximos documentos» solo aplica si cambió algo que se imprime en ellos.
    const emitterChanged = (Object.keys(emitter) as (keyof typeof emitter)[]).some(
      (key) => JSON.stringify(emitter[key]) !== JSON.stringify(settings[key]),
    )
    try {
      await updateSettings({
        ...emitter,
        whatsappNumber: toWhatsappNumber(values.phone),
        about: values.about.trim(),
        mission: values.mission.trim(),
        vision: values.vision.trim(),
        values: parseValues(values.values),
      })
    } catch (error) {
      // L10: el servidor valida; su mensaje se muestra y el formulario conserva lo escrito.
      return toast(error instanceof Error ? error.message : 'No se pudieron guardar los cambios.', 'danger')
    }
    toast(emitterChanged ? 'Cambios guardados · los datos del emisor aplican a los próximos documentos' : 'Cambios guardados', 'success')
  }

  /** Vista previa en vivo de cómo se imprime el emisor en cotizaciones y facturas. */
  const preview = {
    name: values.name.trim() || settings.name,
    address: values.address.trim() || settings.address,
    phones: [values.phone.trim(), values.phone2.trim()].filter(Boolean),
    email: values.email.trim() || settings.email,
    legalName: values.legalName.trim().toUpperCase() || settings.legalName,
    nit: values.nit.trim(),
    nrc: values.nrc.trim(),
    economicActivity: values.economicActivity.trim(),
    establishmentType: values.establishmentType,
  }

  return {
    bind,
    errors,
    canEdit,
    onSubmit,
    isLoading,
    preview,
    establishmentOptions: ESTABLISHMENT_TYPES.map((v) => ({ value: v, label: v })),
    /** Numeración: último emitido y la próxima factura con la semilla escrita. */
    invoicing: {
      lastIssued: lastIssued === null ? null : formatInvoiceNumber(lastIssued),
      next: next === null ? null : formatInvoiceNumber(next),
    },
    /** Página «Nosotros»: longitudes actuales para los contadores de la sección. */
    about: {
      limits: ABOUT_LIMITS,
      lengths: { about: values.about.trim().length, mission: values.mission.trim().length, vision: values.vision.trim().length },
      valueCount: parseValues(values.values).length,
    },
    /** IVA: normativa nacional, solo informativo aquí. */
    taxPercent: Math.round(settings.taxRate * 100),
  }
}

export type IdentityFormApi = ReturnType<typeof useIdentityForm>
