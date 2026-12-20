/*
  The show being edited. This is the only copy of the show's data: components read from
  here and make every change through these actions.
*/
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'

import { colors } from '@/constants/colors'
import { AUDIO_MQTT_NAME } from '@/constants/nodeTypes'
import type { AnimationSettings, NodeType, Show, ShowAnimation, ShowChannel } from '@/types/show'

export interface NewChannel {
  channelName: string
  mqttName: string
  type: NodeType
}

function createEmptyShow(): Show {
  return {
    showName: '',
    version: 1,
    startTime: '00:00',
    stopTime: '01:00',
    channels: [],
  }
}

/** Copies show data. Shows are plain JSON, and structuredClone() can't copy Vue's proxies. */
function copy<T>(data: T): T {
  return JSON.parse(JSON.stringify(data))
}

/** Makes every index match its position. Call after adding, removing or moving anything. */
function renumber(channels: ShowChannel[]) {
  channels.forEach((channel, channelIndex) => {
    channel.channelIndex = channelIndex
    channel.animations.forEach((animation, nodeIndex) => {
      animation.nodeIndex = nodeIndex
      animation.channelIndex = channelIndex
    })
  })
}

/** Fills in the saved fields that are derived from other settings. */
function withDerivedFields(settings: AnimationSettings, type: NodeType): AnimationSettings {
  const result = copy(settings)
  if (result.color) {
    result.colorIndex = colors.findIndex((color) => color.value === result.color)
  }
  if (type === 'AudioNode') {
    result.filename = result.animation
    result.startMs = result.start_ms
  }
  return result
}

/** Fills in data that the original GUI left out of some channels. */
function repairChannel(channel: ShowChannel) {
  const isAudio = channel.type === 'AudioNode'
  channel.animations ??= []
  channel.animations.forEach((animation) => {
    animation.duration = Number(animation.duration) || 0
  })
  // The first channel of a new show was saved without its mqttName, which had been
  // stored as the channelName instead
  channel.mqttName ||= isAudio ? AUDIO_MQTT_NAME : channel.channelName
  channel.channelName ||= channel.mqttName
  if (isAudio) {
    channel.animations.forEach((clip) => {
      clip.animation ||= clip.filename ?? ''
      clip.start_ms ??= clip.startMs ?? 0
      clip.stop_ms ??= 0
    })
  }
}

export const useShowStore = defineStore('show', () => {
  const show = ref<Show>(createEmptyShow())

  const hasChannels = computed(() => show.value.channels.length > 0)
  const hasAudioChannel = computed(() =>
    show.value.channels.some((channel) => channel.type === 'AudioNode'),
  )

  function getChannel(channelIndex: number): ShowChannel {
    const channel = show.value.channels[channelIndex]
    if (!channel) throw new RangeError(`There is no channel ${channelIndex}`)
    return channel
  }

  function getAnimation(channelIndex: number, nodeIndex: number): ShowAnimation {
    const animation = getChannel(channelIndex).animations[nodeIndex]
    if (!animation) {
      throw new RangeError(`There is no animation ${nodeIndex} in channel ${channelIndex}`)
    }
    return animation
  }

  // ----- Show -----

  /** Replaces the current show, for example with a saved or imported one. */
  function loadShow(newShow: Show) {
    const loadedShow = { ...createEmptyShow(), ...copy(newShow) }
    loadedShow.channels ??= []
    loadedShow.channels.forEach(repairChannel)
    renumber(loadedShow.channels)
    show.value = loadedShow
  }

  function clearShow() {
    show.value = createEmptyShow()
  }

  function setShowName(showName: string) {
    show.value.showName = showName
  }

  function setShowTimes(times: Partial<Pick<Show, 'startTime' | 'stopTime'>>) {
    Object.assign(show.value, times)
  }

  // ----- Channels -----

  /** Adds a channel. Returns false if it would be a second audio channel. */
  function addChannel({ channelName, mqttName, type }: NewChannel): boolean {
    const isAudio = type === 'AudioNode'
    if (isAudio && hasAudioChannel.value) return false

    const channel: ShowChannel = {
      channelIndex: 0, // set by renumber()
      channelName: channelName.replace(/\s+/g, ''),
      mqttName,
      type,
      animations: [],
    }
    if (isAudio) {
      show.value.channels.unshift(channel) // audio always goes first
    } else {
      show.value.channels.push(channel)
    }
    renumber(show.value.channels)
    return true
  }

  function updateChannel(
    channelIndex: number,
    names: Pick<ShowChannel, 'channelName' | 'mqttName'>,
  ) {
    const channel = getChannel(channelIndex)
    channel.channelName = names.channelName
    channel.mqttName = names.mqttName
  }

  /** Adds a copy below the original. Returns false for an audio channel (only one allowed). */
  function duplicateChannel(channelIndex: number): boolean {
    const original = getChannel(channelIndex)
    if (original.type === 'AudioNode') return false

    const duplicate = copy(original)
    duplicate.channelName += '2'
    duplicate.mqttName += '2'
    show.value.channels.splice(channelIndex + 1, 0, duplicate)
    renumber(show.value.channels)
    return true
  }

  function deleteChannel(channelIndex: number) {
    getChannel(channelIndex) // splice() would ignore or misread a bad index
    show.value.channels.splice(channelIndex, 1)
    renumber(show.value.channels)
  }

  // ----- Animations -----

  function addAnimation(channelIndex: number, settings: AnimationSettings) {
    const channel = getChannel(channelIndex)
    channel.animations.push({
      ...withDerivedFields(settings, channel.type),
      nodeIndex: channel.animations.length,
      channelIndex,
    })
  }

  function updateAnimation(channelIndex: number, nodeIndex: number, settings: AnimationSettings) {
    const { type } = getChannel(channelIndex)
    const animation = getAnimation(channelIndex, nodeIndex)
    Object.assign(animation, withDerivedFields(settings, type), { nodeIndex, channelIndex })
  }

  function deleteAnimation(channelIndex: number, nodeIndex: number) {
    getAnimation(channelIndex, nodeIndex) // splice() would ignore or misread a bad index
    getChannel(channelIndex).animations.splice(nodeIndex, 1)
    renumber(show.value.channels)
  }

  return {
    show,
    hasChannels,
    hasAudioChannel,
    loadShow,
    clearShow,
    setShowName,
    setShowTimes,
    addChannel,
    updateChannel,
    duplicateChannel,
    deleteChannel,
    addAnimation,
    updateAnimation,
    deleteAnimation,
  }
})
