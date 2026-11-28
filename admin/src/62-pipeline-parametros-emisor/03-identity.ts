/**
 * Datos del EMISOR que se imprimen en cotizaciones y facturas (lógica pura).
 *
 * Origen de cada campo en los documentos:
 *  · Encabezado (cotización y factura): nombre comercial, dirección, teléfonos, correo.
 *  · Bloque "Datos del emisor" de la factura (DTE): razón social, NIT, NRC,
 *    actividad económica y tipo de establecimiento.
 *  · IVA: normativa (13%), no se edita aquí.
 * Los documentos ya emitidos guardan su propia copia: editar no los altera.
 */
// `type` (no `interface`) para ser compatible con `useFormState` (índice de strings).
export type IdentityValues = {
  name: string
  email: string
  phone: string
  phone2: string
  address: string
  legalName: string
  nit: string
  nrc: string
  economicActivity: string
  establishmentType: string
  /** Próximo número de factura (correlativo interno). Vacío = continuar la secuencia. */
  invoiceSeed: string
  /** Página «Nosotros» del store. `values` = un valor por línea. */
  about: string
  mission: string
  vision: string
  values: string
}

/** Límites de la página «Nosotros» (= `06-ajustes.schema` de la API). */
export const ABOUT_LIMITS = { about: 600, mission: 500, vision: 500, minText: 20, maxValues: 8, valueMin: 3, valueMax: 60 } as const

/** Valores escritos uno por línea → lista sin líneas vacías. */
export const parseValues = (text: string): string[] =>
  text
    .split('\n')
    .map((v) => v.trim())
    .filter(Boolean)

/** Tipos de establecimiento del catálogo de Hacienda para el DTE. */
export const ESTABLISHMENT_TYPES = ['Casa matriz', 'Sucursal / Agencia', 'Bodega', 'Predio y/o patio']

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/
const PHONE = /^[0-9+\-\s]{8,15}$/
/** NRC: hasta 7 dígitos, guion y dígito verificador (ej. 367628-0). */
const NRC = /^\d{1,7}-\d$/
const digits = (v: string) => v.replace(/\D/g, '')

/** Correlativo interno con 6 dígitos (ej. 15800 → "015800"). */
export const formatInvoiceNumber = (n: number): string => String(n).padStart(6, '0')

/**
 * Próxima factura que se emitirá: la semilla solo adelanta la secuencia
 * (misma regla que la emisión en el servidor, L15: máx(último + 1, semilla)).
 */
export const nextInvoiceNumber = (seed: string, lastIssued: number | null): number | null => {
  const s = /^\d+$/.test(seed.trim()) ? Number(seed.trim()) : 0
  return lastIssued === null ? (s || null) : Math.max(lastIssued + 1, s)
}

export function validateIdentity(v: IdentityValues, lastIssued: number | null = null): Record<string, string> {
  const e: Record<string, string> = {}
  if (v.name.trim().length < 3) e.name = 'Ingresa el nombre comercial.'
  if (!EMAIL.test(v.email.trim())) e.email = 'Correo no válido.'
  if (!PHONE.test(v.phone.trim())) e.phone = 'Teléfono obligatorio (ej. 7038-8225).'
  if (v.phone2.trim() && !PHONE.test(v.phone2.trim())) e.phone2 = 'Teléfono no válido.'
  if (v.address.trim().length < 10) e.address = 'Escribe la dirección completa (mín. 10 caracteres).'
  if (v.legalName.trim().length < 3) e.legalName = 'Ingresa la razón social registrada en Hacienda.'
  // NIT de 14 dígitos o DUI homologado (9 dígitos), con o sin guiones.
  if (![9, 14].includes(digits(v.nit).length)) e.nit = 'NIT de 14 dígitos (o DUI homologado de 9).'
  if (!NRC.test(v.nrc.trim())) e.nrc = 'Formato NRC: 367628-0'
  if (v.economicActivity.trim().length < 5) e.economicActivity = 'Indica la actividad económica (giro).'
  if (!v.establishmentType) e.establishmentType = 'Selecciona el tipo de establecimiento.'
  const L = ABOUT_LIMITS
  const text = (value: string, label: string, max: number): string | undefined => {
    const n = value.trim().length
    if (n < L.minText) return `${label}: mínimo ${L.minText} caracteres.`
    if (n > max) return `${label}: máximo ${max} caracteres.`
  }
  const about = text(v.about, 'Acerca de', L.about)
  if (about) e.about = about
  const mission = text(v.mission, 'Misión', L.mission)
  if (mission) e.mission = mission
  const vision = text(v.vision, 'Visión', L.vision)
  if (vision) e.vision = vision
  const values = parseValues(v.values)
  if (values.length === 0) e.values = 'Agrega al menos un valor.'
  else if (values.length > L.maxValues) e.values = `Máximo ${L.maxValues} valores.`
  else if (values.some((x) => x.length < L.valueMin || x.length > L.valueMax)) e.values = `Cada valor: de ${L.valueMin} a ${L.valueMax} caracteres.`
  else if (new Set(values.map((x) => x.toLowerCase())).size !== values.length) e.values = 'Hay valores repetidos.'
  const seed = v.invoiceSeed.trim()
  if (seed) {
    if (!/^\d{1,6}$/.test(seed) || Number(seed) < 1) e.invoiceSeed = 'Número entero de 1 a 999999.'
    // Un número ya usado no se puede repetir (incluye facturas anuladas).
    else if (lastIssued !== null && Number(seed) <= lastIssued) e.invoiceSeed = `Debe ser mayor que el último emitido (${formatInvoiceNumber(lastIssued)}).`
  }
  return e
}

/** Número de WhatsApp en formato internacional a partir del teléfono principal. */
export const toWhatsappNumber = (phone: string): string => {
  const d = digits(phone)
  return d.length === 8 ? `503${d}` : d
}
