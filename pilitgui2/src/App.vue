<script setup lang="ts">
import { useShowStorage } from '@/composables/useShowStorage'
import ShowEditorPage from '@/pages/ShowEditorPage.vue'

const { storageError } = useShowStorage()
</script>

<template>
  <UApp>
    <ShowEditorPage :storage-error="storageError" />
  </UApp>
</template>
