import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'

import { createAnimationSettings } from '@/constants/nodeTypes'
import type { NodeType, Show } from '@/types/show'

import { useShowStore } from '../show'

const sampleShowPath = resolve('../SampleShow.json')

function readSampleShow(): Show {
  return JSON.parse(readFileSync(sampleShowPath, 'utf-8'))
}

let store: ReturnType<typeof useShowStore>

function addChannel(name: string, type: NodeType = 'OnOffNode') {
  return store.addChannel({ channelName: name, mqttName: name, type })
}

function addAnimation(channelIndex: number, animation: string, duration = 10) {
  store.addAnimation(channelIndex, { animation, duration })
}

const channelNames = () => store.show.channels.map((channel) => channel.channelName)
const animationNames = (channelIndex: number) =>
  store.show.channels[channelIndex]?.animations.map((animation) => animation.animation)

function expectIndexesToMatchPositions() {
  store.show.channels.forEach((channel, channelIndex) => {
    expect(channel.channelIndex).toBe(channelIndex)
    channel.animations.forEach((animation, nodeIndex) => {
      expect(animation).toMatchObject({ channelIndex, nodeIndex })
    })
  })
}

beforeEach(() => {
  setActivePinia(createPinia())
  store = useShowStore()
})

describe('show', () => {
  it('starts empty, with the same structure as the original GUI', () => {
    expect(JSON.stringify(store.show)).toBe(
      '{"showName":"","version":1,"startTime":"00:00","stopTime":"01:00","channels":[]}',
    )
  })

  it('changes one show time without affecting the other', () => {
    store.setShowTimes({ startTime: '16:30', stopTime: '22:00' })
    store.setShowTimes({ startTime: '17:00' })

    expect(store.show).toMatchObject({ startTime: '17:00', stopTime: '22:00' })
  })

  it('clears everything', () => {
    store.setShowName('Christmas')
    addChannel('arch')
    store.clearShow()

    expect(store.show.showName).toBe('')
    expect(store.hasChannels).toBe(false)
  })
})

describe('loadShow', () => {
  it('keeps the sample show unchanged, other than correcting nodeIndex', () => {
    const expected = readSampleShow()
    expected.channels.forEach((channel) =>
      channel.animations.forEach((animation, index) => (animation.nodeIndex = index)),
    )
    store.loadShow(readSampleShow())

    // Compares strings so that the order of the keys is checked too
    expect(JSON.stringify(store.show)).toBe(JSON.stringify(expected))
  })

  it('does not change or share the object it is given', () => {
    const original = readSampleShow()
    store.loadShow(original)
    store.setShowName('Changed')
    store.deleteChannel(0)

    expect(original).toEqual(readSampleShow())
  })

  it('accepts a show without channels', () => {
    store.loadShow({ showName: 'Empty' } as Show)

    expect(store.show).toMatchObject({ showName: 'Empty', startTime: '00:00', channels: [] })
  })

  it('restores the mqttName that the original GUI left out of the first channel', () => {
    const channel = { channelIndex: 0, channelName: 'arch1', type: 'PixelNode', animations: [] }
    store.loadShow({ showName: 'Old', channels: [channel] } as unknown as Show)

    expect(store.show.channels[0]?.mqttName).toBe('arch1')
  })

  it('adds the audio fields that the player needs', () => {
    const clip = { filename: 'song.wav', startMs: 500, duration: 9, nodeIndex: 0, channelIndex: 0 }
    const channel = { channelName: 'Music', mqttName: '', type: 'AudioNode', animations: [clip] }
    store.loadShow({ showName: 'Old', channels: [channel] } as unknown as Show)

    expect(store.show.channels[0]).toMatchObject({
      mqttName: 'musicplayer',
      animations: [{ animation: 'song.wav', filename: 'song.wav', start_ms: 500, stop_ms: 0 }],
    })
  })
})

describe('channels', () => {
  it('saves a channel with the same structure as the original GUI', () => {
    store.addChannel({ channelName: 'My Arch', mqttName: 'arch1', type: 'PixelNode' })

    expect(JSON.stringify(store.show.channels[0])).toBe(
      '{"channelIndex":0,"channelName":"MyArch","mqttName":"arch1","type":"PixelNode","animations":[]}',
    )
  })

  it('puts the audio channel first and renumbers the others', () => {
    addChannel('arch')
    addAnimation(0, 'on')

    expect(addChannel('music', 'AudioNode')).toBe(true)
    expect(channelNames()).toEqual(['music', 'arch'])
    expectIndexesToMatchPositions()
  })

  it('allows only one audio channel', () => {
    addChannel('music', 'AudioNode')

    expect(addChannel('more', 'AudioNode')).toBe(false)
    expect(store.duplicateChannel(0)).toBe(false)
    expect(channelNames()).toEqual(['music'])
  })

  it('renames a channel', () => {
    addChannel('arch')
    store.updateChannel(0, { channelName: 'Big Arch', mqttName: 'arch9' })

    expect(store.show.channels[0]).toMatchObject({ channelName: 'Big Arch', mqttName: 'arch9' })
  })

  it('duplicates a channel below the original, even when the show has audio', () => {
    addChannel('music', 'AudioNode')
    addChannel('arch')
    addChannel('tree')
    addAnimation(1, 'on')

    expect(store.duplicateChannel(1)).toBe(true)
    expect(channelNames()).toEqual(['music', 'arch', 'arch2', 'tree'])
    expect(store.show.channels[2]?.mqttName).toBe('arch2')
    expectIndexesToMatchPositions()
  })

  it('keeps the animations of a duplicate separate from the original', () => {
    addChannel('arch')
    addAnimation(0, 'on')
    store.duplicateChannel(0)
    store.updateAnimation(1, 0, { animation: 'off', duration: 5 })

    expect(animationNames(0)).toEqual(['on'])
    expect(animationNames(1)).toEqual(['off'])
  })

  it('deletes a channel and renumbers the others', () => {
    addChannel('a')
    addChannel('b')
    addChannel('c')
    addAnimation(2, 'on')
    store.deleteChannel(1)

    expect(channelNames()).toEqual(['a', 'c'])
    expectIndexesToMatchPositions()
  })

  it('rejects a channel index that does not exist', () => {
    addChannel('a')

    expect(() => store.deleteChannel(-1)).toThrow(RangeError)
    expect(() => store.deleteChannel(1)).toThrow(RangeError)
    expect(channelNames()).toEqual(['a'])
  })
})

describe('animations', () => {
  it('adds each animation to the right channel', () => {
    addChannel('a')
    addChannel('b')
    addAnimation(0, 'on')
    addAnimation(1, 'off')

    expect(animationNames(0)).toEqual(['on'])
    expect(animationNames(1)).toEqual(['off'])
    expectIndexesToMatchPositions()
  })

  it('saves a pixel animation with the same structure as the original GUI', () => {
    addChannel('arch', 'PixelNode')
    const settings = createAnimationSettings('PixelNode')
    store.addAnimation(0, { ...settings, animation: 'slinky', color: 'red' })

    expect(JSON.stringify(store.show.channels[0]?.animations[0])).toBe(
      '{"animation":"slinky","color":"red","colorIndex":6,"duration":10,"loopDelay":10,' +
        '"holdTime":50,"repeatable":true,"nodeIndex":0,"channelIndex":0}',
    )
  })

  it('keeps the derived audio fields in step', () => {
    addChannel('music', 'AudioNode')
    const settings = createAnimationSettings('AudioNode')
    store.addAnimation(0, { ...settings, animation: 'a.wav', start_ms: 100 })
    store.updateAnimation(0, 0, { ...settings, animation: 'b.wav', start_ms: 200 })

    expect(store.show.channels[0]?.animations[0]).toMatchObject({
      animation: 'b.wav',
      filename: 'b.wav',
      start_ms: 200,
      startMs: 200,
    })
  })

  it('does not share the settings object it is given', () => {
    addChannel('a')
    const settings = { animation: 'on', duration: 10 }
    store.addAnimation(0, settings)
    settings.duration = 99

    expect(store.show.channels[0]?.animations[0]?.duration).toBe(10)
  })

  it('deletes the right animation after an earlier delete', () => {
    addChannel('a')
    for (const name of ['first', 'second', 'third', 'fourth']) addAnimation(0, name)
    store.deleteAnimation(0, 0)
    store.deleteAnimation(0, 1)

    expect(animationNames(0)).toEqual(['second', 'fourth'])
    expectIndexesToMatchPositions()
  })

  it('rejects an animation index that does not exist', () => {
    addChannel('a')
    addAnimation(0, 'on')

    expect(() => store.deleteAnimation(0, 1)).toThrow(RangeError)
    expect(() => store.updateAnimation(0, 1, { animation: 'off', duration: 1 })).toThrow(RangeError)
    expect(animationNames(0)).toEqual(['on'])
  })
})
