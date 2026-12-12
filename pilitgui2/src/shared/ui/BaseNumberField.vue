<!-- A labeled box for a whole number. The value is undefined while the box is empty. -->
<script setup lang="ts">
const { min = 0 } = defineProps<{
  label: string
  /** For example, "seconds" */
  unit: string
  min?: number
  help?: string
  error?: string
}>()

const model = defineModel<number>()

function update(value: unknown) {
  model.value = value === '' || value == null ? undefined : Number(value)
}
</script>

<template>
  <UFormField :label="label" :hint="unit" :help="help" :error="error">
    <UInput
      type="number"
      class="w-full"
      :min="min"
      step="1"
      :model-value="model"
      @update:model-value="update"
    />
  </UFormField>
</template>
