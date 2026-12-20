import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { useShowStore } from '@/stores/show'
import type { Show } from '@/types/show'

import { ShowFileError, useShowFile } from '../useShowFile'

const sampleShowText = readFileSync(resolve('../SampleShow.json'), 'utf-8')

let store: ReturnType<typeof useShowStore>
let importShow: ReturnType<typeof useShowFile>['importShow']
let exportShow: ReturnType<typeof useShowFile>['exportShow']

/** Runs an export, and returns the file that would have been downloaded. */
async function captureExport() {
  const createObjectURL = vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:test')
  let fileName = ''
  vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (
    this: HTMLAnchorElement,
  ) {
    fileName = this.download
  })
  exportShow()
  const blob = createObjectURL.mock.calls[0]?.[0] as Blob
  return { fileName, contents: await blob.text() }
}

beforeEach(() => {
  setActivePinia(createPinia())
  store = useShowStore()
  ;({ importShow, exportShow } = useShowFile())
})

describe('importing and exporting', () => {
  it('exports the sample show as it was imported, other than correcting nodeIndex', async () => {
    const expected: Show = JSON.parse(sampleShowText)
    expected.channels.forEach((channel) =>
      channel.animations.forEach((animation, index) => (animation.nodeIndex = index)),
    )
    importShow(sampleShowText)
    const { fileName, contents } = await captureExport()

    expect(fileName).toBe('2026Christmas.json')
    // Compares strings so that the order of the keys is checked too
    expect(contents).toBe(JSON.stringify(expected))
  })
})

describe('importShow', () => {
  it('accepts a show as it is saved in Local Storage', () => {
    importShow(JSON.stringify({ showName: 'Saved', show: JSON.parse(sampleShowText) }))

    expect(store.show.showName).toBe('2026Christmas')
  })

  it.each([
    ['text that is not JSON', 'hello', 'not valid JSON'],
    ['an empty string', '', 'not valid JSON'],
    ['JSON that is not an object', '[1, 2]', 'not a PiLit show file'],
    ['null', 'null', 'not a PiLit show file'],
    ['an unrelated object', '{"name": "x"}', 'not a PiLit show file'],
    ['channels that are not a list', '{"channels": {}}', 'list of channels'],
    ['a channel that is not an object', '{"channels": [null]}', 'Channel 1 is not valid'],
    ['an unknown type', '{"channels": [{"type": "Laser"}]}', 'unknown type: Laser'],
    ['a missing type', '{"channels": [{}]}', 'unknown type: none'],
    ['a built-in property as a type', '{"channels": [{"type": "toString"}]}', 'unknown type'],
    [
      'bad animations',
      '{"channels": [{"type": "PixelNode", "animations": [1]}]}',
      'animations that are not valid',
    ],
  ])('rejects %s and keeps the current show', (_, text, message) => {
    store.setShowName('Current')

    expect(() => importShow(text)).toThrow(ShowFileError)
    expect(() => importShow(text)).toThrow(message)
    expect(store.show.showName).toBe('Current')
  })
})

describe('exportShow', () => {
  it('refuses to export when the start and stop times are the same', () => {
    store.setShowTimes({ startTime: '16:30', stopTime: '16:30' })

    expect(exportShow).toThrow(ShowFileError)
  })

  it('refuses to export channels without animations, and names them', () => {
    for (const name of ['arch', 'tree', 'globe']) {
      store.addChannel({ channelName: name, mqttName: name, type: 'OnOffNode' })
    }
    store.addAnimation(1, { animation: 'on', duration: 10 })

    expect(exportShow).toThrow(ShowFileError)
    expect(exportShow).toThrow('arch, globe')
  })

  it('gives an unnamed show a file name', async () => {
    expect((await captureExport()).fileName).toBe('show.json')
  })
})
