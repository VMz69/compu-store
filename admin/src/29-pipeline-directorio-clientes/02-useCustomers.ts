import { useMemo, useState, type ChangeEvent } from 'react'
import { ensurePermission, usePermission } from '@/00-director-acceso'
import { usePagination } from '@/70-pipeline-orden-paginacion/04-usePagination'
import { buildWhatsAppLink } from '@/83-pipeline-recursos-publicos/04-whatsapp'
import { askConfirm } from '@/72-pipeline-confirmaciones-globales/03-confirm.store'
import { openModal } from '@/73-pipeline-modales-globales/03-modal.store'
import { toast } from '@/76-pipeline-avisos-globales/02-toast.store'
import { CUSTOMER_TYPE_LABELS, filterCustomers } from '../30-pipeline-registro-clientes/03-customer.service'
import { useCustomerStats } from '../33-pipeline-historial-clientes/02-statsPort'
import { CUSTOMERS_MODALS } from '../30-pipeline-registro-clientes/04-modals'
import { useCustomersStore } from '../33-pipeline-historial-clientes/00-director-historial-clientes'
import type { Customer, CustomerStatusFilter, CustomerType } from '../33-pipeline-historial-clientes/03-types'

export const CUSTOMER_PAGE_SIZES = [10, 25, 50, 75, 100]

const CUSTOMER_TYPES: CustomerType[] = ['persona', 'empresa']
/** Pestañas de estado (con el total de cada una, sin depender del buscador ni del tipo, como en Ofertas). */
const STATUS_TABS: { id: CustomerStatusFilter; label: string }[] = [
  { id: 'all', label: 'Todos' },
  { id: 'active', label: 'Activos' },
  { id: 'inactive', label: 'Inactivos' },
]

/**
 * Directorio de clientes: filtros, paginación, métricas de compra por cliente
 * (derivadas de los pedidos) y acciones con validación de permisos.
 */
export function useCustomers() {
  const customers = useCustomersStore((s) => s.customers)
  const deleteCustomer = useCustomersStore((s) => s.deleteCustomer)
  // Métricas provistas por Pedidos a través del puerto (sin importar el feature).
  const statsOf = useCustomerStats()
  const canManage = usePermission('canManageCustomers')
  const canDelete = usePermission('canDeleteCustomers')
  const [search, setSearch] = useState('')
  const [type, setType] = useState<'all' | CustomerType>('all')
  const [status, setStatus] = useState<CustomerStatusFilter>('all')

  const rows = useMemo(
    () =>
      filterCustomers(customers, { search, type, status }).map((customer) => ({
        customer,
        stats: statsOf(customer),
        whatsappLink: buildWhatsAppLink(customer.phone, `Hola ${customer.name}, te saludamos de CompuStore SV.`),
      })),
    [customers, statsOf, search, type, status],
  )
  const { pageItems, pagination } = usePagination(rows, {
    pageSizeOptions: CUSTOMER_PAGE_SIZES,
    resetKey: `${search}|${type}|${status}`,
  })

  const promptDelete = (customer: Customer) => {
    const { orderCount } = statsOf(customer)
    askConfirm({
      title: 'Eliminar cliente',
      message:
        orderCount > 0
          ? `${customer.name} tiene ${orderCount} pedido(s). Los pedidos se conservan, pero el cliente saldrá del directorio. Si solo quieres ocultarlo, márcalo como inactivo.`
          : `¿Eliminar a ${customer.name} del directorio?`,
      confirmText: 'Eliminar',
      onConfirm: () => {
        if (!ensurePermission('canDeleteCustomers', 'No tienes permiso para eliminar clientes')) return
        deleteCustomer(customer.id)
        toast(`Cliente ${customer.name} eliminado`, 'info')
      },
    })
  }

  return {
    rows: pageItems,
    pagination,
    totalCount: rows.length,
    filters: {
      search,
      type,
      status,
      /** Tipo con su total («Empresas (3)»): reemplaza la línea de resumen que repetía las pestañas. */
      typeOptions: [
        { value: 'all', label: 'Todos los tipos' },
        ...CUSTOMER_TYPES.map((value) => ({ value, label: `${CUSTOMER_TYPE_LABELS[value]} (${customers.filter((c) => c.type === value).length})` })),
      ],
      statusTabs: STATUS_TABS.map((tab) => ({
        ...tab,
        count: tab.id === 'all' ? customers.length : customers.filter((c) => c.active === (tab.id === 'active')).length,
      })),
      /** Ubicación en la barra («Clientes › Activos»). */
      areaLabel: STATUS_TABS.find((tab) => tab.id === status)?.label ?? 'Todos',
      onSearch: (e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value),
      clearSearch: () => setSearch(''),
      onType: (e: ChangeEvent<HTMLSelectElement>) => setType(e.target.value as 'all' | CustomerType),
      onStatus: (id: CustomerStatusFilter) => setStatus(id),
    },
    canManage,
    canDelete,
    openCreate: () => openModal(CUSTOMERS_MODALS.customerForm, null),
    openEdit: (customer: Customer) => openModal(CUSTOMERS_MODALS.customerForm, customer),
    promptDelete,
  }
}

export type CustomersApi = ReturnType<typeof useCustomers>
export type CustomerRowData = CustomersApi['rows'][number]
