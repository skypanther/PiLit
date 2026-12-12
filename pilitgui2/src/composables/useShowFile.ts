/*
  Imports and exports the show files that are used by pilit_player.py.
*/
import { nodeTypes } from '@/constants/nodeTypes'
import { useShowStore } from '@/stores/show'
import type { Show } from '@/types/show'

/** A problem with a show file. The message is written to be shown to the user. */
export class ShowFileError extends Error {}

type JsonObject = Record<string, unknown>

function isObject(value: unknown): value is JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function checkChannel(channel: unknown, index: number) {
  const position = `Channel ${index + 1}`
  if (!isObject(channel)) throw new ShowFileError(`${position} is not valid.`)

  if (typeof channel.type !== 'string' || !Object.hasOwn(nodeTypes, channel.type)) {
    throw new ShowFileError(`${position} has an unknown type: ${channel.type ?? 'none'}.`)
  }
  const animations = channel.animations ?? []
  if (!Array.isArray(animations) || !animations.every(isObject)) {
    throw new ShowFileError(`${position} has animations that are not valid.`)
  }
}

/** Reads the contents of a show file. Throws a ShowFileError if it isn't a usable show. */
export function parseShow(fileContents: string): Show {
  let contents: unknown
  try {
    contents = JSON.parse(fileContents)
  } catch {
    throw new ShowFileError('This is not valid JSON. Check that you pasted the whole file.')
  }

  // Also accept a show as it's saved in Local Storage: { showName, show }
  const show = isObject(contents) && isObject(contents.show) ? contents.show : contents
  if (!isObject(show) || !('showName' in show || 'channels' in show)) {
    throw new ShowFileError('This is not a PiLit show file.')
  }
  const channels = show.channels ?? []
  if (!Array.isArray(channels)) throw new ShowFileError('The list of channels is not valid.')
  channels.forEach(checkChannel)

  // The store fills in anything else that's missing
  return show as unknown as Show
}

function downloadFile(fileName: string, contents: string) {
  const url = URL.createObjectURL(new Blob([contents], { type: 'application/json' }))
  const link = document.createElement('a')
  link.href = url
  link.download = fileName
  link.click()
  // Wait, because some browsers start the download after click() returns
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export function useShowFile() {
  const store = useShowStore()

  /** Replaces the current show. Throws a ShowFileError, keeping the current show, on failure. */
  function importShow(fileContents: string) {
    store.loadShow(parseShow(fileContents))
  }

  /** Downloads the show. Throws a ShowFileError if the player couldn't run it. */
  function exportShow() {
    const { show } = store
    if (show.startTime === show.stopTime) {
      throw new ShowFileError(
        "You can't set start and stop times to the same value. Did you forget to set them?",
      )
    }
    const emptyChannels = show.channels.filter((channel) => channel.animations.length === 0)
    if (emptyChannels.length > 0) {
      const names = emptyChannels.map((channel) => channel.channelName).join(', ')
      throw new ShowFileError(`Add at least one animation to each of these channels: ${names}`)
    }
    downloadFile(`${show.showName || 'show'}.json`, JSON.stringify(show))
  }

  return { importShow, exportShow }
}
