import { useMemo, useState, type ChangeEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ensurePermission, usePermission } from '@/00-director-acceso'
import { SALES_MODALS, startOrderFromQuote, useQuoteOrderLink } from '@/00-director-ventas'
import { usePagination } from '@/70-pipeline-orden-paginacion/04-usePagination'
import { askConfirm } from '@/72-pipeline-confirmaciones-globales/03-confirm.store'
import { openModal } from '@/73-pipeline-modales-globales/03-modal.store'
import { toast } from '@/76-pipeline-avisos-globales/02-toast.store'
import { calcTotals, effectiveStatus, filterQuotes, isConvertible, QUOTE_STATUS_META, validUntil } from '../51-pipeline-persistencia-cotizaciones/02-quote.service'
import { QUOTES_MODALS } from '../50-pipeline-documento-cotizacion/04-modals'
import { useQuotesStore } from '../51-pipeline-persistencia-cotizaciones/00-director-persistencia-cotizaciones'
import type { Quote, QuoteStatus, QuoteStoredStatus } from '../51-pipeline-persistencia-cotizaciones/03-types'

export const QUOTE_PAGE_SIZES = [10, 25, 50, 75, 100]

/** Pestañas de estado (estado efectivo: «vencida» y «convertida» se derivan al leer). */
const STATUS_TABS: { id: 'all' | QuoteStatus; label: string }[] = [
  { id: 'all', label: 'Todas' },
  { id: 'emitida', label: 'Emitidas' },
  { id: 'aceptada', label: 'Aceptadas' },
  { id: 'rechazada', label: 'Rechazadas' },
  { id: 'vencida', label: 'Vencidas' },
  { id: 'convertida', label: 'Convertidas' },
]

const DENIED = 'No tienes permiso para gestionar cotizaciones'

/** Listado de cotizaciones: filtros, paginación, totales por fila y acciones. */
export function useQuotes() {
  const navigate = useNavigate()
  const quotes = useQuotesStore((s) => s.quotes)
  const setStatus = useQuotesStore((s) => s.setStatus)
  const deleteQuote = useQuotesStore((s) => s.deleteQuote)
  const canManage = usePermission('canManageQuotes')
  const canCreateOrders = usePermission('canChangeOrderStatus')
  const orderOf = useQuoteOrderLink()
  const [search, setSearch] = useState('')
  const [status, setStatusFilter] = useState<'all' | QuoteStatus>('all')

  const rows = useMemo(
    () =>
      filterQuotes(quotes, search, status, orderOf).map((quote) => ({
        quote,
        orderId: orderOf(quote.id),
        status: effectiveStatus(quote, orderOf(quote.id)),
        totals: calcTotals(quote.items, quote.charges ?? [], quote.issuer.taxRate),
        validUntil: validUntil(quote),
      })),
    [quotes, search, status, orderOf],
  )
  const { pageItems, pagination } = usePagination(rows, { pageSizeOptions: QUOTE_PAGE_SIZES, resetKey: `${search}|${status}` })

  /** Total por estado efectivo, sin depender del buscador (como en Ofertas). */
  const statusTabs = useMemo(() => {
    const counts = new Map<QuoteStatus, number>()
    for (const quote of quotes) {
      const st = effectiveStatus(quote, orderOf(quote.id))
      counts.set(st, (counts.get(st) ?? 0) + 1)
    }
    return STATUS_TABS.map((tab) => ({ ...tab, count: tab.id === 'all' ? quotes.length : (counts.get(tab.id) ?? 0) }))
  }, [quotes, orderOf])

  const changeStatus = (quote: Quote, next: QuoteStoredStatus) => {
    if (!ensurePermission('canManageQuotes', DENIED)) return
    setStatus(quote.id, next)
    toast(`Cotización ${quote.id} marcada como ${QUOTE_STATUS_META[next].label.toLowerCase()}`, 'success')
  }

  const promptDelete = (quote: Quote) => {
    const orderId = orderOf(quote.id)
    if (orderId) return toast(`No se puede eliminar: la cotización originó el pedido ${orderId}.`, 'warning')
    askConfirm({
      title: 'Eliminar cotización',
      message: `¿Eliminar la cotización ${quote.id} de ${quote.customer.name}? Esta acción no se puede deshacer.`,
      confirmText: 'Eliminar',
      onConfirm: () => {
        if (!ensurePermission('canManageQuotes', DENIED)) return
        deleteQuote(quote.id)
        toast(`Cotización ${quote.id} eliminada`, 'info')
      },
    })
  }

  /**
   * Cotización → Pedido. Reglas: vigente (emitida o aceptada), sin pedido activo.
   * Se respetan precios y descuentos cotizados (D-18: también en el servidor); el stock se valida en el constructor.
   */
  const convert = (quote: Quote) => {
    if (!ensurePermission('canChangeOrderStatus', 'No tienes permiso para registrar pedidos')) return
    const current = effectiveStatus(quote, orderOf(quote.id))
    if (!isConvertible(current)) return toast(`La cotización ${quote.id} está ${QUOTE_STATUS_META[current].label.toLowerCase()}: no se puede convertir.`, 'warning')
    // L16: tampoco una aceptada después de su validez (el servidor responde 422 con el mismo mensaje).
    if (new Date(validUntil(quote)) < new Date()) return toast(`La cotización ${quote.id} está vencida: emite una nueva cotización.`, 'warning')
    const { customerId, name, phone, email } = quote.customer
    startOrderFromQuote({ quoteId: quote.id, customer: { customerId, name, phone, email }, items: quote.items, charges: quote.charges ?? [], notes: quote.notes })
    navigate('/pedidos/nuevo')
  }

  return {
    rows: pageItems,
    pagination,
    totalCount: rows.length,
    canManage,
    canConvert: canManage && canCreateOrders,
    filters: {
      search,
      status,
      statusTabs,
      /** Ubicación en la barra («Cotizaciones › Emitidas»). */
      areaLabel: STATUS_TABS.find((tab) => tab.id === status)?.label ?? 'Todas',
      onSearch: (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
      clearSearch: () => setSearch(''),
      onStatus: (id: 'all' | QuoteStatus) => setStatusFilter(id),
    },
    openNew: () => navigate('/cotizaciones/nueva'),
    openPreview: (quote: Quote) => openModal(QUOTES_MODALS.preview, quote.id),
    accept: (quote: Quote) => changeStatus(quote, 'aceptada'),
    reject: (quote: Quote) => changeStatus(quote, 'rechazada'),
    promptDelete,
    convert,
    openOrder: (orderId: string) => openModal(SALES_MODALS.orderDetail, orderId),
  }
}

export type QuotesApi = ReturnType<typeof useQuotes>
export type QuoteRowData = QuotesApi['rows'][number]
