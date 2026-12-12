<!-- Invites the user to add a channel, or to start a new show if it's empty -->
<script setup lang="ts">
import { useShowStore } from '@/stores/show'

const emit = defineEmits<{ add: [] }>()
const store = useShowStore()
</script>

<template>
  <div
    class="sticky left-0 mx-auto flex w-72 flex-col items-center justify-center gap-4 rounded-xl border border-secondary p-4 text-center text-secondary"
    :class="store.hasChannels ? 'my-4' : 'my-16 h-72'"
  >
    <p v-if="store.hasChannels">Add Another Channel</p>
    <p v-else>
      Let's get this show on the road!<br />
      Start a new show by clicking the +
    </p>
    <UButton
      icon="i-lucide-circle-plus"
      size="xl"
      color="secondary"
      :aria-label="store.hasChannels ? 'Add a channel' : 'Start a new show'"
      @click="emit('add')"
    />
  </div>
</template>
