<!-- One animation in a channel's timeline. Its width shows its duration. Set its colors with class. -->
<script setup lang="ts">
import { computed } from 'vue'

import { MIN_BLOCK_WIDTH, PIXELS_PER_SECOND } from '@/constants/timeline'
import type { ShowAnimation } from '@/types/show'

const { animation } = defineProps<{ animation: ShowAnimation }>()
const emit = defineEmits<{ edit: []; delete: [] }>()

const width = computed(() => Math.max(animation.duration * PIXELS_PER_SECOND, MIN_BLOCK_WIDTH))

const lines = computed(() => {
  const { color, duration, loopDelay, holdTime } = animation
  const delays = [
    loopDelay !== undefined && `LD: ${loopDelay}`,
    holdTime !== undefined && `HT: ${holdTime}`,
  ]
  return [animation.animation, color, `D: ${duration}`, delays.filter(Boolean).join(', ')].filter(
    Boolean,
  )
})
</script>

<template>
  <div
    class="relative h-full shrink-0 border-r"
    :style="{ width: `${width}px` }"
  >
    <button
      type="button"
      class="flex size-full cursor-pointer flex-col overflow-hidden p-1 pr-5 text-left text-[11px] leading-[14px] hover:bg-white/10"
      :aria-label="`Edit animation ${animation.nodeIndex + 1}: ${lines.join(', ')}`"
      @click="emit('edit')"
    >
      <span v-for="(line, index) in lines" :key="index" class="w-full truncate">{{ line }}</span>
    </button>
    <UButton
      class="absolute top-0.5 right-0.5 p-0.5"
      icon="i-lucide-circle-minus"
      size="xs"
      color="secondary"
      variant="ghost"
      :aria-label="`Delete animation ${animation.nodeIndex + 1}`"
      @click="emit('delete')"
    />
  </div>
</template>
