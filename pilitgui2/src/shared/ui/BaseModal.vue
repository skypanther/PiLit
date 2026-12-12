<!--
  A dialog containing a form, with Close and submit buttons.
  Create it with v-if when it's needed, and remove it on @closed (after its closing
  animation), so that it starts fresh each time.
-->
<script setup lang="ts">
import { useId } from 'vue'

const {
  submitLabel = 'Save Changes',
  submitColor = 'primary',
  canSubmit = true,
} = defineProps<{
  title: string
  description?: string
  submitLabel?: string
  submitColor?: 'primary' | 'error'
  canSubmit?: boolean
}>()

const open = defineModel<boolean>('open', { required: true })
const emit = defineEmits<{ submit: []; closed: [] }>()

const formId = useId()

function submit() {
  if (canSubmit) emit('submit')
}
</script>

<template>
  <UModal
    v-model:open="open"
    :title="title"
    :description="description"
    :ui="{ footer: 'justify-end' }"
    @after:leave="emit('closed')"
  >
    <template #body>
      <form :id="formId" class="space-y-4" novalidate @submit.prevent="submit">
        <slot />
      </form>
    </template>
    <template #footer>
      <UButton label="Close" color="neutral" variant="outline" @click="open = false" />
      <UButton
        type="submit"
        :form="formId"
        :label="submitLabel"
        :color="submitColor"
        :disabled="!canSubmit"
      />
    </template>
  </UModal>
</template>
