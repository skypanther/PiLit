<!-- A labeled drop-down list. Long lists can be searched. -->
<script setup lang="ts">
import { computed } from 'vue'

interface SelectItem {
  label: string
  value: string
  description?: string
}

const { items } = defineProps<{
  label: string
  items: SelectItem[]
  placeholder?: string
  /** Show a dot of color beside each item. The values must be CSS colors. */
  swatches?: boolean
}>()

const model = defineModel<string>()

const selectedItem = computed(() => items.find((item) => item.value === model.value))
</script>

<template>
  <UFormField :label="label" :help="selectedItem?.description">
    <USelectMenu
      class="w-full"
      :items="items"
      value-key="value"
      :placeholder="placeholder"
      :search-input="items.length > 10"
      :ui="swatches && selectedItem ? { base: 'ps-8' } : {}"
      :model-value="selectedItem?.value"
      @update:model-value="model = $event"
    >
      <template v-if="swatches && selectedItem" #leading>
        <span
          class="size-3 rounded-full ring ring-accented"
          :style="{ backgroundColor: selectedItem.value }"
        />
      </template>
      <template v-if="swatches" #item-leading="{ item }">
        <span
          class="mt-1 size-3 shrink-0 rounded-full ring ring-accented"
          :style="{ backgroundColor: item.value }"
        />
      </template>
    </USelectMenu>
  </UFormField>
</template>
