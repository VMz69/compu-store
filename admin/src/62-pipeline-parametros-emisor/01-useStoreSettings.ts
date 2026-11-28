import { useSettingsStore } from './02-store'

/** Identidad comercial vigente (editable desde Ajustes › Identidad). */
export function useStoreSettings() {
  return useSettingsStore((s) => s.settings)
}

/**
 * Ciudad de la sucursal sin el departamento («Cojutepeque, Cuscatlán» → «Cojutepeque»), desde la
 * identidad comercial. Sustituye los literales del admin (auditoría previa a L19).
 */
export function useBranchCity() {
  return useSettingsStore((s) => s.settings.city.split(',')[0]?.trim() ?? '')
}
