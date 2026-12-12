/*
  Keeps the show in the browser's Local Storage, in the original GUI's format:

    PiLit: [{ "showName": "Christmas", "show": { ...the show... } }, ...]

  Only the first entry is used. Any others are left as they are.
*/
import { readonly, ref } from 'vue'

import { useShowStore } from '@/stores/show'
import type { Show } from '@/types/show'

const STORAGE_KEY = 'PiLit'

interface SavedShow {
  showName: string
  show: Show
}

function readSavedShows(): SavedShow[] {
  const savedShows = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')
  if (!Array.isArray(savedShows)) throw new Error('Saved shows are not in a list')
  return savedShows
}

/** Loads the saved show into the store, then saves it again after every change. */
export function useShowStorage() {
  const store = useShowStore()
  const storageError = ref('')

  function loadSavedShow() {
    try {
      const [savedShow] = readSavedShows()
      if (savedShow) store.loadShow(savedShow.show)
    } catch (error) {
      console.error(error)
      storageError.value = 'Your saved show could not be read.'
    }
  }

  function saveShow() {
    let savedShows: SavedShow[] = []
    try {
      savedShows = readSavedShows()
    } catch {
      // Already reported by loadSavedShow(). Replace the unreadable data.
    }
    savedShows[0] = { showName: store.show.showName, show: store.show }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(savedShows))
      storageError.value = ''
    } catch (error) {
      console.error(error)
      storageError.value = 'Your latest changes could not be saved. Export the show to keep them.'
    }
  }

  loadSavedShow()
  store.$subscribe(saveShow)

  return { storageError: readonly(storageError) }
}
