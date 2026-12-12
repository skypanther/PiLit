/*
  Everything the app needs to know about each type of node.

  To add a node type: add its name to NodeType in types/show.ts, add its image to
  assets/images, and add an entry here. You might also need to update
  make_animation_command() in pilit_player.py.
*/
import leapingArch from '@/assets/images/leaping_arch.jpg'
import lightSwitch from '@/assets/images/light_switch.jpg'
import megaTree from '@/assets/images/mega_tree.jpg'
import movinMax from '@/assets/images/movin_max.png'
import musicNote from '@/assets/images/music_note3.png'
import pixelTree from '@/assets/images/pixel_tree.gif'
import sphero from '@/assets/images/sphero_img.jpg'
import spotlight from '@/assets/images/spotlight.png'
import type { AnimationSettings, NodeType } from '@/types/show'

import {
  movinMaxAnimations,
  multiRelayAnimations,
  onOffAnimations,
  pixelAnimations,
  shellyAnimations,
  spheroAnimations,
  type AnimationOption,
} from './animations'
import { audioClips } from './audioClips'

/** Settings that only some node types have. All types have an animation and a duration. */
export type OptionalField =
  | 'color'
  | 'repeatable'
  | 'loopDelay'
  | 'holdTime'
  | 'start_ms'
  | 'stop_ms'

export interface NodeTypeDefinition {
  label: string
  image: string
  /** Tailwind classes for the background and border colors of the channel's row */
  rowClass: string
  animations: AnimationOption[]
  /** Optional settings to show in the animation editor, in display order */
  fields: OptionalField[]
  /** Starting values for a new animation */
  defaults: AnimationSettings
  /** Lowest allowed loop delay, in milliseconds */
  minLoopDelay?: number
}

/** The topic that nodes/music_player subscribes to */
export const AUDIO_MQTT_NAME = 'musicplayer'

const pixelFields: OptionalField[] = ['repeatable', 'color', 'loopDelay', 'holdTime']

const pixelDefaults: AnimationSettings = {
  animation: '',
  color: '',
  colorIndex: null,
  duration: 10,
  loopDelay: 10,
  holdTime: 50,
  repeatable: true,
}

const onOffDefaults: AnimationSettings = { animation: '', duration: 10 }

// Listed in the order shown when choosing a channel type
export const nodeTypes: Record<NodeType, NodeTypeDefinition> = {
  AudioNode: {
    label: 'Audio Channel',
    image: musicNote,
    rowClass: 'bg-row-darkest border-primary/60',
    animations: audioClips,
    fields: ['start_ms', 'stop_ms'],
    defaults: {
      animation: '',
      filename: '',
      startMs: 0,
      start_ms: 0,
      stop_ms: 0,
      duration: 0,
    },
  },
  PixelNode: {
    label: 'RGB Pixel Node',
    image: leapingArch,
    rowClass: 'bg-row-medium border-(--ui-bg)',
    animations: pixelAnimations,
    fields: pixelFields,
    defaults: pixelDefaults,
  },
  PixelTree: {
    label: 'RGB Pixel Tree',
    image: pixelTree,
    rowClass: 'bg-row-light border-primary/60',
    animations: pixelAnimations,
    fields: pixelFields,
    defaults: pixelDefaults,
  },
  OnOffNode: {
    label: 'On / Off (spotlight) Node',
    image: spotlight,
    rowClass: 'bg-row-dark border-row-light',
    animations: onOffAnimations,
    fields: [],
    defaults: onOffDefaults,
  },
  ShellyNode: {
    label: 'Shelly On / Off Node',
    image: lightSwitch,
    rowClass: 'bg-row-dark border-row-light',
    animations: shellyAnimations,
    fields: [],
    defaults: onOffDefaults,
  },
  MultiRelayNode: {
    label: 'Mega Tree (multi-relay)',
    image: megaTree,
    rowClass: 'bg-row-medium border-(--ui-bg)',
    animations: multiRelayAnimations,
    fields: ['loopDelay'],
    defaults: { animation: '', duration: 10, loopDelay: 200 },
    minLoopDelay: 200,
  },
  SpheroNode: {
    label: 'Sphero Pixel Node',
    image: sphero,
    rowClass: 'bg-row-darkest border-primary/60',
    animations: spheroAnimations,
    fields: pixelFields,
    defaults: pixelDefaults,
  },
  MovinMax: {
    label: 'Movin Max',
    image: movinMax,
    rowClass: 'bg-row-medium border-(--ui-bg)',
    animations: movinMaxAnimations,
    fields: [],
    defaults: onOffDefaults,
  },
}

/** Returns the starting settings for a new animation on the given type of node. */
export function createAnimationSettings(type: NodeType): AnimationSettings {
  const settings = { ...nodeTypes[type].defaults }
  if (type === 'AudioNode') {
    return { waveformId: `waveform-${Date.now()}`, ...settings }
  }
  return settings
}
