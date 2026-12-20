import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { nextTick } from 'vue'

import { useShowStore } from '@/stores/show'

import { useShowStorage } from '../useShowStorage'

const arch = {
  channelIndex: 0,
  channelName: 'Arch',
  mqttName: 'arch1',
  type: 'OnOffNode',
  animations: [],
}
const savedShow = {
  showName: 'Christmas',
  version: 1,
  startTime: '16:30',
  stopTime: '22:00',
  channels: [arch],
}

const readStorage = () => JSON.parse(localStorage.getItem('PiLit') ?? 'null')

/** Simulates opening the page: a new store, filled from whatever is in storage. */
function openApp() {
  setActivePinia(createPinia())
  return { store: useShowStore(), ...useShowStorage() }
}

beforeEach(() => localStorage.clear())

describe('useShowStorage', () => {
  it('starts with an empty show, and saves nothing, when there is no saved show', async () => {
    const { store, storageError } = openApp()
    await nextTick()

    expect(store.hasChannels).toBe(false)
    expect(storageError.value).toBe('')
    expect(localStorage.getItem('PiLit')).toBeNull()
  })

  it('loads a show saved by the original GUI', () => {
    localStorage.setItem('PiLit', JSON.stringify([{ showName: 'Christmas', show: savedShow }]))

    expect(openApp().store.show).toEqual(savedShow)
  })

  it('saves changes in the same format as the original GUI', async () => {
    const { store } = openApp()
    store.loadShow(savedShow as never)
    await nextTick()

    expect(readStorage()).toEqual([{ showName: 'Christmas', show: savedShow }])
  })

  it('saves changes made deep inside the show', async () => {
    const { store } = openApp()
    store.loadShow(savedShow as never)
    await nextTick()
    store.addAnimation(0, { animation: 'on', duration: 10 })
    await nextTick()

    expect(readStorage()[0].show.channels[0].animations).toHaveLength(1)
  })

  it('does not bring back a cleared show after a reload', async () => {
    localStorage.setItem('PiLit', JSON.stringify([{ showName: 'Christmas', show: savedShow }]))
    openApp().store.clearShow()
    await nextTick()

    expect(openApp().store.hasChannels).toBe(false)
  })

  it('leaves other saved shows as they are', async () => {
    const other = { showName: 'Other', show: { ...savedShow, showName: 'Other' } }
    localStorage.setItem(
      'PiLit',
      JSON.stringify([{ showName: 'Christmas', show: savedShow }, other]),
    )
    openApp().store.setShowName('Renamed')
    await nextTick()

    expect(readStorage()[0].showName).toBe('Renamed')
    expect(readStorage()[1]).toEqual(other)
  })

  it('reports unreadable data, and keeps it until something changes', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    localStorage.setItem('PiLit', '{oops')
    const { store, storageError } = openApp()
    await nextTick()

    expect(storageError.value).toContain('could not be read')
    expect(localStorage.getItem('PiLit')).toBe('{oops')

    store.setShowName('New')
    await nextTick()

    expect(storageError.value).toBe('')
    expect(readStorage()[0].showName).toBe('New')
  })

  it('reports when a change cannot be saved', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    const { store, storageError } = openApp()
    vi.spyOn(localStorage, 'setItem').mockImplementation(() => {
      throw new Error('Storage is full')
    })
    store.setShowName('New')
    await nextTick()

    expect(storageError.value).toContain('could not be saved')
  })
})
