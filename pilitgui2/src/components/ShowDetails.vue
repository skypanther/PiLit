<!-- The show's name and times. Click any of them to edit. -->
<script setup lang="ts">
import { computed, ref } from 'vue'

import ShowDetailsModal from '@/components/ShowDetailsModal.vue'
import { useShowStore } from '@/stores/show'

const store = useShowStore()
const isEditing = ref(false)

const details = computed(() => [
  { label: 'Show Name', value: store.show.showName || 'Empty Show' },
  { label: 'Start Time', value: store.show.startTime },
  { label: 'Stop Time', value: store.show.stopTime },
])
</script>

<template>
  <button
    type="button"
    class="cursor-pointer px-4 py-2 text-left text-sm hover:bg-elevated"
    title="Edit show details"
    @click="isEditing = true"
  >
    <span v-for="{ label, value } in details" :key="label" class="flex">
      <span class="w-24 text-muted">{{ label }}:</span>
      <span>{{ value }}</span>
    </span>
  </button>
  <ShowDetailsModal v-if="isEditing" @closed="isEditing = false" />
</template>
