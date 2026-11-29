import type { Brand, Category, Product, Review, OfferCampaign } from '@/00-director-modelos'
import type { StoreConfig } from '@/01-pipeline-identidad-tienda/00-director-identidad-tienda'

/**
 * Adaptadores (D-14): traducen el contrato de la API (docs/fase-1/contratos-A.md §4)
 * a los tipos que ya consumen las vistas del store.
 */

/* ---------- Contrato de la API ---------- */

export interface ProductoApi {
  id: number
  slug: string
  sku: string
  nombre: string
  descripcion: string
  categoria: { slug: string; nombre: string }
  marca: { slug: string; nombre: string }
  precio: string
  precioAnterior: string | null
  disponible: number
  etiqueta: string | null
  imagenes: string[]
  especificaciones: { clave: string; valor: string }[]
  calificacion: number | null
  totalResenas: number
}

export interface CategoriaApi {
  slug: string
  nombre: string
  icono: string
  descripcion: string
  totalProductos: number
  /** Posición por pedidos (sin eliminados ni cancelados); la API no publica el conteo. */
  ranking: number
}

export interface MarcaApi {
  slug: string
  nombre: string
  sitioWeb: string | null
  descripcion: string
  icono: string | null
  totalProductos: number
  /** Posición por pedidos (sin eliminados ni cancelados); la API no publica el conteo. */
  ranking: number
}

export interface IdentidadApi {
  nombre: string
  eslogan: string
  ciudad: string
  pais: string
  direccion: string
  direccionCorta: string
  telefonos: string[]
  whatsapp: string
  correo: string
  horario: string
  horarioCorto: string
  acercaDe: string
  mision: string
  vision: string
  valores: string[]
  redes: Record<string, string>
  moneda: { codigo: string; simbolo: string; locale: string }
}

export type EstadoLineaApi = 'ok' | 'ajustada' | 'agotado' | 'no-disponible'

export interface LineaValidadaApi {
  productoId: number
  nombre: string | null
  precioUnitario: string | null
  cantidadSolicitada: number
  cantidadDisponible: number
  subtotal: string
  estado: EstadoLineaApi
}

export interface CarritoValidadoApi {
  lineas: LineaValidadaApi[]
  total: string
  valido: boolean
}

/** Reseña publicada (L17): la API solo devuelve las aprobadas, sin datos de moderación. */
export interface ResenaApi {
  id: number
  autor: string
  ciudad: string
  calificacion: number
  comentario: string
  creadoEn: string
}

/* ---------- Traducción ---------- */

/** Portada genérica para productos sin fotos (no es un dato de negocio). */
export const SIN_IMAGEN = 'https://placehold.co/400x300/f8fafc/94a3b8?text=Sin+imagen'
const ICONO_MARCA = 'fa-solid fa-tag'

export const aProducto = (p: ProductoApi): Product => ({
  id: p.id,
  name: p.nombre,
  slug: p.slug,
  brand: p.marca.slug,
  category: p.categoria.slug,
  brandName: p.marca.nombre,
  categoryName: p.categoria.nombre,
  price: Number(p.precio),
  originalPrice: p.precioAnterior === null ? null : Number(p.precioAnterior),
  stock: p.disponible,
  badge: p.etiqueta,
  rating: p.calificacion ?? 0,
  reviewsCount: p.totalResenas,
  imageUrl: p.imagenes[0] ?? SIN_IMAGEN,
  images: p.imagenes.slice(1),
  description: p.descripcion,
  specs: p.especificaciones.map(({ clave, valor }) => `${clave}: ${valor}`),
})

/** Fecha corta del negocio («6 nov 2026»), en la hora de El Salvador. */
const FECHA_RESENA = new Intl.DateTimeFormat('es-SV', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'America/El_Salvador' })

/**
 * Reseña aprobada → `Review`. Sin título (el formulario no lo captura) ni «Compra Verificada»
 * (la API no verifica compras): no se inventan datos.
 */
export const aReview = (r: ResenaApi): Review => ({
  id: r.id,
  author: r.autor,
  city: r.ciudad,
  rating: r.calificacion,
  date: FECHA_RESENA.format(new Date(r.creadoEn)).replace('.', ''),
  title: '',
  comment: r.comentario,
  verified: false,
  status: 'aprobado',
})

export const aCategoria = (c: CategoriaApi): Category => ({
  id: c.slug,
  name: c.nombre,
  slug: c.slug,
  icon: c.icono,
  description: c.descripcion,
  rank: c.ranking,
})

export const aMarca = (m: MarcaApi): Brand => ({
  id: m.slug,
  name: m.nombre,
  slug: m.slug,
  icon: m.icono ?? ICONO_MARCA,
  description: m.descripcion,
  rank: m.ranking,
})

/**
 * Identidad → `STORE_CONFIG`. Las vistas usan `phones[0]` y `phones[1]`: con un
 * solo teléfono se repite el primero para no romper la vista de contacto.
 */
export const aIdentidad = (i: IdentidadApi): StoreConfig => {
  const phones = i.telefonos.length === 0 ? [i.whatsapp] : i.telefonos
  return {
    name: i.nombre,
    tagline: i.eslogan,
    city: i.ciudad,
    country: i.pais,
    address: i.direccion,
    addressShort: i.direccionCorta,
    phones: phones.length === 1 ? [phones[0], phones[0]] : phones,
    whatsappNumber: i.whatsapp,
    email: i.correo,
    schedule: i.horario,
    scheduleShort: i.horarioCorto,
    about: i.acercaDe,
    mission: i.mision,
    vision: i.vision,
    values: i.valores,
    socials: {
      facebook: i.redes.facebook ?? '',
      instagram: i.redes.instagram ?? '',
      tiktok: i.redes.tiktok ?? '',
      whatsapp: i.redes.whatsapp ?? `https://wa.me/${i.whatsapp}`,
    },
    currency: { code: i.moneda.codigo, symbol: i.moneda.simbolo, locale: i.moneda.locale },
  }
}

/** Oferta vigente pública (L12 + pulido previo a L19). */
export interface OfertaApi {
  id: number
  titulo: string
  etiqueta: string
  descripcion: string
  tipoDescuento: 'porcentaje' | 'monto'
  valor: string
  fin: string
  productoIds: number[]
}

export const aOferta = (o: OfertaApi): OfferCampaign => ({
  id: o.id,
  title: o.titulo,
  badge: o.etiqueta,
  description: o.descripcion,
  discountType: o.tipoDescuento === 'porcentaje' ? 'percent' : 'amount',
  value: Number(o.valor),
  endsAt: o.fin,
  productIds: o.productoIds,
})

