<!-- A channel's title and picture, followed by its animations -->
<script setup lang="ts">
import type { ContextMenuItem } from '@nuxt/ui'
import { computed } from 'vue'

import AnimationBlock from '@/components/AnimationBlock.vue'
import { formatDuration } from '@/utils/formatDuration'
import { nodeTypes } from '@/constants/nodeTypes'
import { useShowStore } from '@/stores/show'
import type { ShowChannel } from '@/types/show'

const { channel } = defineProps<{ channel: ShowChannel }>()
const emit = defineEmits<{
  edit: []
  addAnimation: []
  editAnimation: [nodeIndex: number]
}>()

const store = useShowStore()

const nodeType = computed(() => nodeTypes[channel.type])
const totalDuration = computed(() =>
  channel.animations.reduce((total, animation) => total + animation.duration, 0),
)

const menuItems = computed<ContextMenuItem[]>(() => [
  { label: 'Edit', icon: 'i-lucide-pencil', onSelect: () => emit('edit') },
  {
    label: 'Duplicate',
    icon: 'i-lucide-copy',
    disabled: channel.type === 'AudioNode', // a show can have only one audio channel
    onSelect: () => store.duplicateChannel(channel.channelIndex),
  },
  {
    label: 'Delete',
    icon: 'i-lucide-trash-2',
    color: 'error',
    onSelect: () => store.deleteChannel(channel.channelIndex),
  },
])
</script>

<template>
  <section class="flex h-20 border-b border-accented" :aria-label="channel.channelName">
    <!-- Stays in view when the timeline is scrolled sideways -->
    <UContextMenu :items="menuItems">
      <div class="sticky left-0 z-10 flex shrink-0 bg-default">
        <button
          type="button"
          class="h-full w-10 rotate-180 cursor-pointer truncate px-1 text-center text-xs [writing-mode:vertical-rl] hover:brightness-125"
          :class="nodeType.rowClass"
          :title="`${channel.channelName}: click to edit, right-click for more`"
          @click="emit('edit')"
        >
          {{ channel.channelName }}
        </button>
        <div class="flex h-full w-20 flex-col">
          <img
            :src="nodeType.image"
            :alt="nodeType.label"
            class="min-h-0 flex-1"
            :class="channel.type === 'AudioNode' ? 'object-contain p-2' : 'bg-neutral-600'"
          />
          <span class="bg-inverted text-center text-[11px] text-inverted">
            {{ formatDuration(totalDuration) }}
          </span>
        </div>
      </div>
    </UContextMenu>
    <AnimationBlock
      v-for="animation in channel.animations"
      :key="animation.nodeIndex"
      :class="nodeType.rowClass"
      :animation="animation"
      @edit="emit('editAnimation', animation.nodeIndex)"
      @delete="store.deleteAnimation(channel.channelIndex, animation.nodeIndex)"
    />
    <UButton
      class="mx-1 self-center"
      icon="i-lucide-circle-plus"
      color="secondary"
      :aria-label="`Add an animation to ${channel.channelName}`"
      @click="emit('addAnimation')"
    />
  </section>
</template>
