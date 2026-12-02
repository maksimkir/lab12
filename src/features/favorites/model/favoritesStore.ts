import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { jsonStorage, storageKey } from '../../../shared/model/storage'

/**
 * Обране — client-owned state: сервер про нього не знає.
 * Зберігаємо лише id тварин, а не їхні дані: дані тварин — server state,
 * вони беруться з кешу TanStack Query (без дублювання і застарілих копій).
 */
interface FavoritesState {
  ids: string[]
  toggle: (petId: string) => void
  remove: (petId: string) => void
  clear: () => void
}

export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (petId) =>
        set((state) => ({
          ids: state.ids.includes(petId) ? state.ids.filter((id) => id !== petId) : [petId, ...state.ids],
        })),
      remove: (petId) => set((state) => ({ ids: state.ids.filter((id) => id !== petId) })),
      clear: () => set({ ids: [] }),
    }),
    { name: storageKey('favorites'), storage: jsonStorage, version: 1 },
  ),
)

/** Селектори: компонент перерендериться лише коли зміниться саме потрібне значення. */
export const useIsFavorite = (petId: string) => useFavoritesStore((state) => state.ids.includes(petId))
export const useFavoritesCount = () => useFavoritesStore((state) => state.ids.length)
