/*
  The structure of a PiLit show file. pilit_player.py reads these files, so key names
  (including the mix of camelCase and snake_case) must not change.
*/

export type NodeType =
  | 'AudioNode'
  | 'PixelNode'
  | 'PixelTree'
  | 'OnOffNode'
  | 'ShellyNode'
  | 'MultiRelayNode'
  | 'SpheroNode'
  | 'MovinMax'

/** The settings of one animation. Which optional fields are used depends on the node type. */
export interface AnimationSettings {
  animation: string
  /** Seconds */
  duration: number

  // RGB pixel nodes
  color?: string
  /** Position of `color` in the colors list */
  colorIndex?: number | null
  /** Milliseconds */
  holdTime?: number
  repeatable?: boolean

  // RGB pixel and multi-relay nodes
  /** Milliseconds */
  loopDelay?: number

  // Audio nodes
  waveformId?: string
  filename?: string
  /** Written by the original GUI. The player reads `start_ms`, so both are saved. */
  startMs?: number
  start_ms?: number
  /** 0 means play to the end of the clip */
  stop_ms?: number
}

/** An animation within a channel. The indexes always match its position in the show. */
export interface ShowAnimation extends AnimationSettings {
  nodeIndex: number
  channelIndex: number
}

export interface ShowChannel {
  channelIndex: number
  channelName: string
  /** MQTT topic that the node subscribes to */
  mqttName: string
  type: NodeType
  animations: ShowAnimation[]
}

export interface Show {
  showName: string
  version: number
  /** 24-hour HH:MM */
  startTime: string
  /** 24-hour HH:MM */
  stopTime: string
  channels: ShowChannel[]
}
