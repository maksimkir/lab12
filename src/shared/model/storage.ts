import { createJSONStorage } from 'zustand/middleware'

/** Префікс ключів localStorage, щоб не конфліктувати з іншими застосунками на тому ж домені. */
export const STORAGE_PREFIX = 'pawly'
export const storageKey = (name: string) => `${STORAGE_PREFIX}:${name}`
export const jsonStorage = createJSONStorage(() => localStorage)
