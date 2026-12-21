import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

// Keep server-rendered content usable even if the scripts never load.
export function useHydrated() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  )
}
