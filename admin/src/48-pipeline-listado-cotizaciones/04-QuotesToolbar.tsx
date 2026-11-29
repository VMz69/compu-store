import type { ReactNode } from 'react'
import { ListToolbar, LiveSearch, SegmentedTabs } from '@/00-director-interfaz'
import { tracer } from '@/00-trazabilidad'
import type { QuotesApi } from './02-useQuotes'

const t = tracer('QuotesToolbar', 'src/48-pipeline-listado-cotizaciones/04-QuotesToolbar.tsx')

interface QuotesToolbarProps {
  api: QuotesApi
  newButton: ReactNode
}

/** Barra estándar de listados: estados (pestañas con total) ··· buscador · "Nueva cotización". */
export function QuotesToolbar({ api, newButton }: QuotesToolbarProps) {
  const { filters } = api

  return (
    <ListToolbar
      traceId="quotes.toolbar"
      context={['Cotizaciones', filters.areaLabel]}
      tabs={
        <SegmentedTabs
          items={filters.statusTabs}
          value={filters.status}
          onChange={filters.onStatus}
          aria-label="Filtrar cotizaciones por estado"
          traceId="quotes.toolbar.status"
        />
      }
      search={
        <LiveSearch
          value={filters.search}
          onChange={filters.onSearch}
          onClear={filters.clearSearch}
          resultCount={api.totalCount}
          placeholder="Buscar número, cliente, producto, vendedor…"
          aria-label="Buscar cotizaciones"
          {...t('quotes.toolbar.search')}
        />
      }
      action={newButton}
    />
  )
}
