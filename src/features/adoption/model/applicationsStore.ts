import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { jsonStorage, storageKey } from '../../../shared/model/storage'
import type { AdoptionApplication } from './types'

/**
 * "Мої заявки" — client-owned state з persist. Сервер підтверджує подання (видає номер),
 * але не дає змоги прочитати заявки назад, тож джерело істини для історії — цей store.
 */
interface ApplicationsState {
  applications: AdoptionApplication[]
  add: (application: AdoptionApplication) => void
  withdraw: (id: string) => void
  restore: (id: string) => void
  remove: (id: string) => void
}

const touch = (application: AdoptionApplication, changes: Partial<AdoptionApplication>) => ({
  ...application,
  ...changes,
  updatedAt: new Date().toISOString(),
})

export const useApplicationsStore = create<ApplicationsState>()(
  persist(
    (set) => ({
      applications: [],
      add: (application) => set((state) => ({ applications: [application, ...state.applications] })),
      withdraw: (id) =>
        set((state) => ({
          applications: state.applications.map((item) => (item.id === id ? touch(item, { status: 'withdrawn' }) : item)),
        })),
      restore: (id) =>
        set((state) => ({
          applications: state.applications.map((item) => (item.id === id ? touch(item, { status: 'submitted' }) : item)),
        })),
      remove: (id) => set((state) => ({ applications: state.applications.filter((item) => item.id !== id) })),
    }),
    { name: storageKey('applications'), storage: jsonStorage, version: 1 },
  ),
)

/** Активна (не відкликана) заявка на конкретну тварину, якщо є. */
export const useActiveApplication = (petId: string) =>
  useApplicationsStore((state) =>
    state.applications.find((item) => item.pet.id === petId && item.status === 'submitted'),
  )

export const useActiveApplicationsCount = () =>
  useApplicationsStore((state) => state.applications.filter((item) => item.status === 'submitted').length)
