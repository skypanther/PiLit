<!-- Marks each second, with a taller mark every 5 seconds -->
<script setup lang="ts">
import { PIXELS_PER_SECOND } from '@/constants/timeline'

const marks = (seconds: number) => {
  const spacing = seconds * PIXELS_PER_SECOND
  return `repeating-linear-gradient(to right, transparent 0 ${spacing - 1}px, currentColor ${spacing - 1}px ${spacing}px)`
}
</script>

<template>
  <!-- Stays in view when the channels are scrolled down -->
  <div class="sticky top-0 z-20 bg-default pl-30 text-muted" aria-hidden="true">
    <div class="relative h-2.5">
      <div class="absolute inset-x-0 bottom-0 h-1/2" :style="{ backgroundImage: marks(1) }" />
      <div class="absolute inset-0" :style="{ backgroundImage: marks(5) }" />
    </div>
  </div>
</template>
