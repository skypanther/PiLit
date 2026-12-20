import { describe, expect, it } from 'vitest'

import type { NodeType } from '@/types/show'

import { createAnimationSettings, nodeTypes } from '../nodeTypes'

describe('createAnimationSettings', () => {
  // The same keys, in the same order, as the original GUI saved
  const pixelKeys = [
    'animation',
    'color',
    'colorIndex',
    'duration',
    'loopDelay',
    'holdTime',
    'repeatable',
  ]
  const expectedKeys: Record<NodeType, string[]> = {
    AudioNode: [
      'waveformId',
      'animation',
      'filename',
      'startMs',
      'start_ms',
      'stop_ms',
      'duration',
    ],
    PixelNode: pixelKeys,
    PixelTree: pixelKeys,
    SpheroNode: pixelKeys,
    OnOffNode: ['animation', 'duration'],
    ShellyNode: ['animation', 'duration'],
    MovinMax: ['animation', 'duration'],
    MultiRelayNode: ['animation', 'duration', 'loopDelay'],
  }

  it.each(Object.keys(nodeTypes) as NodeType[])('has the expected keys for %s', (type) => {
    expect(Object.keys(createAnimationSettings(type))).toEqual(expectedKeys[type])
  })

  it('returns a new object each time', () => {
    createAnimationSettings('PixelNode').duration = 99

    expect(createAnimationSettings('PixelNode').duration).toBe(10)
  })
})
