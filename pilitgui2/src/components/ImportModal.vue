<!-- Replaces the current show with the pasted contents of a show file -->
<script setup lang="ts">
import { ref, watch } from 'vue'

import { ShowFileError, useShowFile } from '@/composables/useShowFile'
import BaseModal from '@/shared/ui/BaseModal.vue'

const emit = defineEmits<{ closed: [] }>()

const { importShow } = useShowFile()

const open = ref(true)
const fileContents = ref('')
const errorMessage = ref('')
watch(fileContents, () => (errorMessage.value = ''))

function submit() {
  try {
    importShow(fileContents.value)
    open.value = false
  } catch (error) {
    if (!(error instanceof ShowFileError)) throw error
    errorMessage.value = error.message
  }
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Import Show File"
    description="This replaces the current show."
    submit-label="Import"
    :can-submit="Boolean(fileContents.trim())"
    @submit="submit"
    @closed="emit('closed')"
  >
    <UFormField
      label="Paste the contents of a PiLit show file (.json) here to import it."
      :error="errorMessage"
    >
      <UTextarea v-model="fileContents" class="w-full font-mono" :rows="12" />
    </UFormField>
  </BaseModal>
</template>
