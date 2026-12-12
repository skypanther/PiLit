<script setup lang="ts">
import { ref } from 'vue'

import AddChannelCard from '@/components/AddChannelCard.vue'
import AnimationModal from '@/components/AnimationModal.vue'
import ChannelModal from '@/components/ChannelModal.vue'
import ChannelRow from '@/components/ChannelRow.vue'
import ShowDetails from '@/components/ShowDetails.vue'
import TimelineRuler from '@/components/TimelineRuler.vue'
import TitleBar from '@/components/TitleBar.vue'
import { useShowStore } from '@/stores/show'
import type { ShowChannel } from '@/types/show'

defineProps<{ storageError: string }>()

const store = useShowStore()

// What each dialog is editing, or null when it's closed.
// Leaving out the channel or nodeIndex means adding a new one.
const channelDialog = ref<{ channel?: ShowChannel } | null>(null)
const animationDialog = ref<{ channel: ShowChannel; nodeIndex?: number } | null>(null)
</script>

<template>
  <div class="flex h-screen flex-col">
    <TitleBar />
    <UAlert v-if="storageError" :title="storageError" color="error" class="rounded-none" />
    <div class="flex">
      <ShowDetails />
    </div>
    <main class="flex-1 overflow-auto">
      <!-- Grows to fit the longest channel, so that everything scrolls together -->
      <div class="w-max min-w-full">
        <TimelineRuler />
        <ChannelRow
          v-for="channel in store.show.channels"
          :key="channel.channelIndex"
          :channel="channel"
          @edit="channelDialog = { channel }"
          @add-animation="animationDialog = { channel }"
          @edit-animation="(nodeIndex) => (animationDialog = { channel, nodeIndex })"
        />
      </div>
      <AddChannelCard @add="channelDialog = {}" />
    </main>
    <ChannelModal v-if="channelDialog" v-bind="channelDialog" @closed="channelDialog = null" />
    <AnimationModal
      v-if="animationDialog"
      v-bind="animationDialog"
      @closed="animationDialog = null"
    />
  </div>
</template>
