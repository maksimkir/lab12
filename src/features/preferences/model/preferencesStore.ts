import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { jsonStorage, storageKey } from '../../../shared/model/storage'

/**
 * UI-налаштування. theme і catalogView зберігаються (persist + partialize),
 * а filtersOpen — тимчасовий стан панелі фільтрів на мобільному, його не зберігаємо.
 */
export type Theme = 'light' | 'dark' | 'system'
export type CatalogView = 'grid' | 'list'

interface PreferencesState {
  theme: Theme
  catalogView: CatalogView
  filtersOpen: boolean
  setTheme: (theme: Theme) => void
  setCatalogView: (view: CatalogView) => void
  setFiltersOpen: (open: boolean) => void
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      theme: 'system',
      catalogView: 'grid',
      filtersOpen: false,
      setTheme: (theme) => set({ theme }),
      setCatalogView: (catalogView) => set({ catalogView }),
      setFiltersOpen: (filtersOpen) => set({ filtersOpen }),
    }),
    {
      name: storageKey('preferences'),
      storage: jsonStorage,
      version: 1,
      partialize: ({ theme, catalogView }) => ({ theme, catalogView }),
    },
  ),
)
