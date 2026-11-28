import { create } from 'zustand'

interface LayoutState {
  isSidebarOpen: boolean
  toggleSidebar: () => void
}

export const useLayoutStore = create<LayoutState>()((set) => ({
  // Abierta desde 1024 px; en pantallas angostas arranca colapsada para no tapar la vista.
  isSidebarOpen: typeof window === 'undefined' || window.matchMedia('(min-width: 1024px)').matches,
  toggleSidebar: () => set((s) => ({ isSidebarOpen: !s.isSidebarOpen })),
}))
