<!-- Adds an animation to a channel, or edits an existing one -->
<script setup lang="ts">
import { computed, ref } from 'vue'

import { colors } from '@/constants/colors'
import { createAnimationSettings, nodeTypes, type OptionalField } from '@/constants/nodeTypes'
import BaseModal from '@/shared/ui/BaseModal.vue'
import BaseNumberField from '@/shared/ui/BaseNumberField.vue'
import BaseSelect from '@/shared/ui/BaseSelect.vue'
import { useShowStore } from '@/stores/show'
import type { AnimationSettings, ShowChannel } from '@/types/show'

const { channel, nodeIndex } = defineProps<{
  channel: ShowChannel
  /** The animation to edit. Leave out to add a new one. */
  nodeIndex?: number
}>()
const emit = defineEmits<{ closed: [] }>()

const store = useShowStore()
const nodeType = nodeTypes[channel.type]
const isAudio = channel.type === 'AudioNode'

const open = ref(true)
const isNew = nodeIndex === undefined
// A copy, so that nothing changes until it's saved
const draft = ref<AnimationSettings>({
  ...createAnimationSettings(channel.type),
  ...(isNew ? {} : channel.animations[nodeIndex]),
})

const hasField = (field: OptionalField) => nodeType.fields.includes(field)

// Includes the saved value even if it's no longer available, such as a deleted sound file
const savedAnimation = draft.value.animation
const animationItems =
  !savedAnimation || nodeType.animations.some((item) => item.value === savedAnimation)
    ? nodeType.animations
    : [{ label: savedAnimation, value: savedAnimation }, ...nodeType.animations]

const isWholeNumber = (value: number | undefined, min: number) =>
  Number.isInteger(value) && Number(value) >= min

const minLoopDelay = nodeType.minLoopDelay ?? 0
const stopError = computed(() => {
  const { start_ms: start = 0, stop_ms: stop = 0 } = draft.value
  return isAudio && stop > 0 && stop <= start ? 'Must be later than the start, or 0' : undefined
})

const canSave = computed(() => {
  const { animation, color, duration, loopDelay, holdTime, start_ms, stop_ms } = draft.value
  return Boolean(
    animation &&
      isWholeNumber(duration, 1) &&
      (!hasField('color') || color) &&
      (!hasField('loopDelay') || isWholeNumber(loopDelay, minLoopDelay)) &&
      (!hasField('holdTime') || isWholeNumber(holdTime, 0)) &&
      (!hasField('start_ms') || isWholeNumber(start_ms, 0)) &&
      (!hasField('stop_ms') || isWholeNumber(stop_ms, 0)) &&
      !stopError.value,
  )
})

function save() {
  if (nodeIndex === undefined) {
    store.addAnimation(channel.channelIndex, draft.value)
  } else {
    store.updateAnimation(channel.channelIndex, nodeIndex, draft.value)
  }
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="isAudio ? 'Audio Settings' : 'Animation Settings'"
    :description="`${channel.channelName} – ${nodeType.label}`"
    :can-submit="canSave"
    @submit="save"
    @closed="emit('closed')"
  >
    <BaseSelect
      v-model="draft.animation"
      :label="isAudio ? 'Sound file' : 'Animation'"
      :items="animationItems"
      :placeholder="isAudio ? 'Choose a sound file' : 'Choose an animation'"
    />
    <UCheckbox v-if="hasField('repeatable')" v-model="draft.repeatable" label="Repeat?" />
    <BaseSelect
      v-if="hasField('color')"
      v-model="draft.color"
      label="Color"
      :items="colors"
      placeholder="Choose a color"
      swatches
    />
    <BaseNumberField v-model="draft.duration" label="Duration" unit="seconds" :min="1" />
    <BaseNumberField
      v-if="hasField('loopDelay')"
      v-model="draft.loopDelay"
      label="Loop Delay"
      :unit="minLoopDelay ? `milliseconds, ${minLoopDelay} minimum` : 'milliseconds'"
      :min="minLoopDelay"
    />
    <BaseNumberField
      v-if="hasField('holdTime')"
      v-model="draft.holdTime"
      label="Hold Time"
      unit="milliseconds"
    />
    <BaseNumberField
      v-if="hasField('start_ms')"
      v-model="draft.start_ms"
      label="Start"
      unit="milliseconds"
    />
    <BaseNumberField
      v-if="hasField('stop_ms')"
      v-model="draft.stop_ms"
      label="Stop"
      unit="milliseconds, 0 = to end of clip"
      :error="stopError"
    />
  </BaseModal>
</template>
