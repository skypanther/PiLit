<!-- Adds a channel, or edits an existing one. Also names the show when adding its first channel. -->
<script setup lang="ts">
import { computed, ref, watch } from 'vue'

import { AUDIO_MQTT_NAME, nodeTypes } from '@/constants/nodeTypes'
import BaseModal from '@/shared/ui/BaseModal.vue'
import BaseSelect from '@/shared/ui/BaseSelect.vue'
import { useShowStore } from '@/stores/show'
import type { NodeType, ShowChannel } from '@/types/show'

const { channel } = defineProps<{
  /** The channel to edit. Leave out to add a new one. */
  channel?: ShowChannel
}>()
const emit = defineEmits<{ closed: [] }>()

const store = useShowStore()

const open = ref(true)
const isFirstChannel = !channel && !store.hasChannels
const title = channel
  ? 'Edit an Animation Channel'
  : isFirstChannel
    ? 'Create a PiLit Animation Show'
    : 'Add an Animation Channel'

const showName = ref(store.show.showName)
const channelName = ref(channel?.channelName ?? '')
const mqttName = ref(channel?.mqttName ?? '')
const type = ref<NodeType | undefined>(channel?.type)

const typeItems = (Object.keys(nodeTypes) as NodeType[])
  .filter((value) => value !== 'AudioNode' || !store.hasAudioChannel)
  .map((value) => ({ label: nodeTypes[value].label, value }))

const isNewAudioChannel = computed(() => !channel && type.value === 'AudioNode')
watch(isNewAudioChannel, (isAudio) => {
  mqttName.value = isAudio ? AUDIO_MQTT_NAME : ''
})

const canSave = computed(() =>
  Boolean(
    channelName.value.trim() &&
      mqttName.value.trim() &&
      type.value &&
      (!isFirstChannel || showName.value.trim()),
  ),
)

function save() {
  if (!type.value) return
  const names = { channelName: channelName.value.trim(), mqttName: mqttName.value.trim() }
  if (channel) {
    store.updateChannel(channel.channelIndex, names)
  } else {
    if (isFirstChannel) store.setShowName(showName.value.trim())
    store.addChannel({ ...names, type: type.value })
  }
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    :title="title"
    :can-submit="canSave"
    @submit="save"
    @closed="emit('closed')"
  >
    <UFormField v-if="isFirstChannel" label="Show Name">
      <UInput v-model="showName" class="w-full" />
    </UFormField>
    <UFormField :label="isFirstChannel ? 'First Channel Title' : 'Title'">
      <UInput v-model="channelName" class="w-full" />
    </UFormField>
    <BaseSelect
      v-if="!channel"
      :model-value="type"
      label="Channel Type"
      :items="typeItems"
      placeholder="Choose a channel type"
      @update:model-value="type = $event as NodeType"
    />
    <UFormField label="MQTT Subscriber" help="The topic that the node subscribes to">
      <UInput v-model="mqttName" class="w-full" :disabled="isNewAudioChannel" />
    </UFormField>
  </BaseModal>
</template>
