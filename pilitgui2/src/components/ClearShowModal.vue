<!-- Confirms before clearing the show, because it can't be undone -->
<script setup lang="ts">
import { ref } from 'vue'

import BaseModal from '@/shared/ui/BaseModal.vue'
import { useShowStore } from '@/stores/show'

const emit = defineEmits<{ closed: [] }>()

const store = useShowStore()
const open = ref(true)

function submit() {
  store.clearShow()
  open.value = false
}
</script>

<template>
  <BaseModal
    v-model:open="open"
    title="Clear this show?"
    submit-label="Clear"
    submit-color="error"
    @submit="submit"
    @closed="emit('closed')"
  >
    <p>All of its channels and animations will be removed. Export it first to keep a copy.</p>
  </BaseModal>
</template>
