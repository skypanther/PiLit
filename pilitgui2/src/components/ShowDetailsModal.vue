<!-- Edits the show's name, start time and stop time -->
<script setup lang="ts">
import { parseTime, type Time } from '@internationalized/date'
import { computed, ref, shallowRef } from 'vue'

import BaseModal from '@/shared/ui/BaseModal.vue'
import { useShowStore } from '@/stores/show'

const emit = defineEmits<{ closed: [] }>()

const store = useShowStore()

/** Reads an HH:MM time. Returns undefined, which leaves the field blank, if it's not valid. */
function toTime(text: string): Time | undefined {
  try {
    return parseTime(text)
  } catch {
    return undefined
  }
}

const toText = (time: Time) => time.toString().slice(0, 5) // HH:MM:SS to HH:MM

const open = ref(true)
const showName = ref(store.show.showName)
const startTime = shallowRef(toTime(store.show.startTime))
const stopTime = shallowRef(toTime(store.show.stopTime))

// Matches get_show_times_for_today() in pilit_player.py
const stopHelp = computed(() =>
  stopTime.value && stopTime.value.hour <= 12
    ? 'The show will stop at this time on the next day.'
    : undefined,
)

const canSave = computed(() => Boolean(showName.value.trim() && startTime.value && stopTime.value))

function save() {
  if (!startTime.value || !stopTime.value) return
  store.setShowName(showName.value.trim())
  store.setShowTimes({ startTime: toText(startTime.value), stopTime: toText(stopTime.value) })
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Show Details"
    :can-submit="canSave"
    @submit="save"
    @closed="emit('closed')"
  >
    <UFormField label="Show Name">
      <UInput v-model="showName" class="w-full" />
    </UFormField>
    <UFormField label="Start Time" hint="24-hour">
      <UInputTime v-model="startTime" :hour-cycle="24" />
    </UFormField>
    <UFormField label="Stop Time" hint="24-hour" :help="stopHelp">
      <UInputTime v-model="stopTime" :hour-cycle="24" />
    </UFormField>
  </BaseModal>
</template>
