import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { jsonStorage, storageKey } from '../../../shared/model/storage'
import type { Profile } from './schema'

/** Профіль заявника — client-owned: використовується для автозаповнення форми заявки. */
interface ProfileState {
  profile: Profile | null
  save: (profile: Profile) => void
  clear: () => void
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      profile: null,
      save: (profile) => set({ profile }),
      clear: () => set({ profile: null }),
    }),
    { name: storageKey('profile'), storage: jsonStorage, version: 1 },
  ),
)
