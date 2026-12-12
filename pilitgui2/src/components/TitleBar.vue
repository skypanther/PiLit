<!-- The app's name, and buttons that act on the whole show -->
<script setup lang="ts">
import { useToast } from '@nuxt/ui/composables'
import { ref } from 'vue'

import ClearShowModal from '@/components/ClearShowModal.vue'
import ImportModal from '@/components/ImportModal.vue'
import { ShowFileError, useShowFile } from '@/composables/useShowFile'
import { useShowStore } from '@/stores/show'

const store = useShowStore()
const toast = useToast()
const { exportShow } = useShowFile()

const openModal = ref<'import' | 'clear' | null>(null)

function exportOrExplain() {
  try {
    exportShow()
  } catch (error) {
    if (!(error instanceof ShowFileError)) throw error
    toast.add({ title: "Can't export this show yet", description: error.message, color: 'error' })
  }
}
</script>

<template>
  <header class="flex items-center gap-2 border-b border-default px-4 py-2">
    <h1 class="mr-auto text-sm text-primary">
      <strong>PiLit GUI</strong> &mdash; Show maker for the PiLit holiday lights framework
    </h1>
    <UButton label="Clear" size="sm" color="error" @click="openModal = 'clear'" />
    <UButton label="Import" size="sm" color="secondary" @click="openModal = 'import'" />
    <UButton v-if="store.hasChannels" label="Export" size="sm" @click="exportOrExplain" />
  </header>
  <ClearShowModal v-if="openModal === 'clear'" @closed="openModal = null" />
  <ImportModal v-if="openModal === 'import'" @closed="openModal = null" />
</template>
